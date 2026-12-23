// Expert Risk Assessment library: encrypted at rest in the repo, decrypted in memory with the AI_LIBRARY_KEY Worker secret.
import { LIBRARY_ENC } from "./library-data.js";
let cache = null;
const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function load(env) {
  if (cache) return cache;
  if (!env.AI_LIBRARY_KEY) return null;
  try {
    const raw = b64(LIBRARY_ENC), iv = raw.slice(0, 12), body = raw.slice(12);
    const key = await crypto.subtle.importKey("raw", b64(env.AI_LIBRARY_KEY), "AES-GCM", false, ["decrypt"]);
    const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, body);
    cache = JSON.parse(new TextDecoder().decode(plain));
    return cache;
  } catch (e) { console.error("library decrypt failed", String(e).slice(0, 200)); return null; }
}
export const LIBRARY_IDS = {
  "Replace a pipe flange / break containment (line breaking)": "line_breaking",
  "Hot work: welding or cutting": "hot_work",
  "Work at height (scaffold, MEWP, ladders)": "work_at_height",
  "Confined space entry (tank / vessel)": "confined_space",
  "Lifting operation (crane / hoist / rigging)": "lifting",
  "Excavation / trenching": "excavation",
  "Electrical maintenance / isolation (LOTO)": "electrical_loto",
  "Pressure / leak testing": "pressure_test",
  "Painting / abrasive blasting": "painting_blasting",
  "Chemical handling / transfer": "chemical_handling",
  "Manual handling / warehouse storage": "manual_handling_warehouse",
  "Vehicle loading / driving on site": "vehicles"
};
export async function getMaster(env, id) {
  if (!id || !/^[a-z_]{3,40}$/.test(id)) return null;
  const lib = await load(env);
  return lib && lib[id] ? { id, ...lib[id] } : null;
}
// Compact text for the prompt: hazards without the work-step wording so the model matches by meaning.
export function masterForSteps(m) {
  return JSON.stringify(m.hazards.map(h => ({ master_step: h.work_step, category: h.category, source: h.source, mechanism: h.mechanism, persons: h.persons, consequences: h.consequences, L: h.L, S: h.S, additional_controls: h.controls, owner: h.owner, due: h.due, verification: h.verify, residual_L: h.rL, residual_S: h.rS })));
}
export function masterForGeneral(m) {
  return JSON.stringify({ ppe: m.ppe, competence: m.competence, emergency: m.emergency, stop_work: m.stop_work, life_saving_rules: m.life_saving_rules, process_safety: m.process_safety, simops: m.simops, environmental: m.environmental });
}
// Code-first assembly: map a user work step to the closest master step and copy its hazard rows (no model call).
const stem = s => new Set((String(s || "").toLowerCase().match(/[a-z]{4,}/g) || []).map(w => w.slice(0, 5)));
export function assembleStep(m, stepText) {
  if (!m || !Array.isArray(m.hazards)) return null;
  const a = stem(stepText); if (!a.size) return null;
  const groups = new Map();
  for (const h of m.hazards) { if (!groups.has(h.work_step)) groups.set(h.work_step, []); groups.get(h.work_step).push(h); }
  let best = null, bestScore = 0;
  for (const [name, rows] of groups) {
    const b = stem(name); let inter = 0; for (const t of a) if (b.has(t)) inter++;
    const score = inter / Math.min(a.size, b.size || 1) * 0.6 + inter / Math.max(a.size, b.size || 1) * 0.4;
    if (inter >= 1 && score > bestScore) { best = rows; bestScore = score; }
  }
  if (!best || bestScore < 0.25) return null;
  return [...best].sort((x, y) => y.L * y.S - x.L * x.S).slice(0, 6).map(h => ({
    work_step: stepText, hazard_category: h.category, hazard_source: h.source, exposure_mechanism: h.mechanism,
    persons_exposed: Array.isArray(h.persons) ? h.persons : [h.persons].filter(Boolean),
    potential_consequences: h.consequences || [], existing_controls: h.existing && h.existing.length ? h.existing : ["Site permit-to-work and safe-system-of-work arrangements (to be confirmed on site)"],
    initial_likelihood: h.L, initial_severity: h.S, residual_likelihood: h.rL, residual_severity: h.rS,
    initial_risk: "PENDING", additional_controls: h.controls || [], control_owner: h.owner || "Performing Authority",
    action_due: h.due || "Before work starts", verification: h.verify || "Supervisor check and sign-off", residual_risk: "PENDING"
  }));
}
