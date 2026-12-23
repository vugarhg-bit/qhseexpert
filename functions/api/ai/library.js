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
