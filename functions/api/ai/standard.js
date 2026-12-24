// The quality standard of QHSE Expert documents: what "good" looks like, section by section.
// Every document is compared with it. Three kinds of fault: too little, weak, wrong.
// What the program can put right itself it puts right; what stays is reported, and in Pro that is Claude's job.
import { strengthen } from "./strengthen.js";
import { asRow } from "./library.js";
import { hazardFor } from "./equipment.js";

// list: fewest items. filled: fields every row needs. text: fewest characters of a field that has to explain something.
export const STANDARD = {
  risk_assessment: {
    list: { hazard_scenarios: 4, ppe_schedule: 3, competence_and_training: 2, emergency_arrangements: 2, stop_work_triggers: 3, monitoring_and_review: 3, references_and_basis: 2 },
    filled: { hazard_scenarios: ["hazard_source", "exposure_mechanism", "potential_consequences", "additional_controls", "control_owner", "verification"] },
    text: { hazard_scenarios: { hazard_source: 5, exposure_mechanism: 10 } }
  },
  method_statement: {
    list: { work_sequence: 2, equipment_schedule: 3, ppe_schedule: 3, prerequisites: 3, responsibilities: 3, references_and_basis: 2 },
    filled: { work_sequence: ["step", "method", "responsible_role", "acceptance", "verification"] },
    text: { work_sequence: { method: 80, acceptance: 20 } }
  },
  toolbox_talk: {
    list: { key_hazards: 3, before_start: 3, stop_work_triggers: 3, emergency: 2, crew_questions: 3 },
    filled: { key_hazards: ["hazard", "what_can_happen", "what_we_do"], crew_questions: ["question", "answer"] },
    text: { key_hazards: { what_can_happen: 15, what_we_do: 25 } }
  },
  incident_report: {
    list: { why_analysis: 5, corrective_actions: 3, root_causes: 2, immediate_causes: 2, evidence_to_collect: 3, timeline: 3 },
    filled: { corrective_actions: ["action", "control_level", "owner", "how_effectiveness_is_checked"] },
    text: { corrective_actions: { action: 25 } }
  },
  training_matrix: { list: { training_matrix: 5, refresher_and_evidence: 5 }, filled: { training_matrix: ["training"], refresher_and_evidence: ["training", "evidence"] } },
  gap_analysis: { list: { required_documents: 8, next_steps: 3 }, filled: { what_is_missing: ["document", "why_it_is_needed", "how_to_get_it"] } },
  iso_audit: { list: { references_and_basis: 1 }, filled: { checklist_rows: ["topic", "question", "evidence", "typical_gap"], assessment_rows: ["situation", "recommendation"] }, text: { checklist_rows: { question: 25 } } },
  document_control: { list: { register_rows: 8 }, filled: { register_rows: ["document_number", "document_title", "discipline", "originator", "approver"] } }
};

const VAGUE = /\b(as required|as necessary|if needed|be careful|take care|be aware|appropriate (measures|precautions|action)|suitable precautions)\b/i;
const BROKEN = /\bundefined\b|\bNaN\b|\[object Object\]|\{\{?\s*\w+\s*\}?\}|\blorem ipsum\b/;
const FILLER = /^(Walking back into the work area|Drawings, permit, isolation or site condition not checked|Tools, materials and waste moved by hand)/i;
const PLAIN = new Set(("hand tool work site area day shift equipment material general standard normal none other various plant small power basic usual daily night time safe safety required condition " +
  "not confirmed applicable unknown yes and the with for from near above below inside outside").split(" ").map(w => w.slice(0, 5)));
const stems = s => (String(s || "").toLowerCase().match(/\p{L}{3,}/gu) || []).map(w => w.replace(/(?<=..)s$/, "").slice(0, 5));
const empty = v => v === undefined || v === null || (typeof v === "string" && !v.trim()) || (Array.isArray(v) && !v.length);
const name = k => k.replace(/_/g, " ");

// The analysis of a document is in its tables. Loose fields often just repeat what the client typed.
const tables = (v, out = [], inside = false) => {
  if (Array.isArray(v)) v.forEach(x => tables(x, out, inside || (!!x && typeof x === "object")));
  else if (v && typeof v === "object") Object.values(v).forEach(x => tables(x, out, inside));
  else if (inside && typeof v === "string") out.push(v);
  return out;
};
const texts = (v, fn) => {
  if (Array.isArray(v)) return v.map(x => texts(x, fn));
  if (v && typeof v === "object") { for (const k of Object.keys(v)) v[k] = texts(v[k], fn); return v; }
  return typeof v === "string" ? fn(v) : v;
};

// Equipment and conditions the client named that no table of the document mentions.
function missedItems(doc, facts) {
  const used = new Set(stems(tables(doc).join(" ")));
  if (!used.size) return [];
  return ["equipment", "conditions"].flatMap(field => String(facts?.[field] || "").split(/[,;\n]+|\band\b/i).map(x => x.trim()).filter(x => {
    const w = stems(x).filter(k => !PLAIN.has(k));
    return w.length && !w.some(k => used.has(k));
  }));
}

// ---- What the program repairs itself ----
function repairText(doc) {
  texts(doc, s => s.replace(/[ \t]{2,}/g, " ").replace(/\b(the|a|an|and|of|to|in|is|are|be|for|with|on) \1\b/gi, "$1").replace(/ +([,;:.])(?=\s|$)/g, "$1"));
  for (const [k, v] of Object.entries(doc)) if (Array.isArray(v) && v.every(x => typeof x === "string")) doc[k] = [...new Map(v.map(x => [x.trim().toLowerCase(), x])).values()];
}

const AT_ANY_STEP = [
  { category: "Physical - access and housekeeping", source: "Access to the work point and items left in walkways", mechanism: "Slip, trip or strike while moving around the area", consequences: ["Sprain, cut or bruise"], persons: ["Work crew"], L: 3, S: 3, controls: ["Engineering: clear, lit access with leads and materials kept off walkways", "Administrative: walk the area before the step starts"], owner: "Work Supervisor", due: "Before the step starts", verify: "Supervisor check", rL: 1, rS: 3 },
  { category: "Organisational - people not briefed", source: "Other people entering the work area", mechanism: "A person who does not know the dangers walks into the step", consequences: ["Injury to a person not in the crew"], persons: ["Others nearby"], L: 2, S: 3, controls: ["Engineering: barriers and signs at every approach", "Administrative: brief neighbouring crews before the step"], owner: "Work Supervisor", due: "Before the step starts", verify: "Supervisor check", rL: 1, rS: 3 }
];
function repairRegister(doc, master, facts) {
  const clamp = v => Math.min(5, Math.max(1, Math.round(Number(v) || 3)));
  const seen = new Set();
  let rows = doc.hazard_scenarios.filter(r => { const k = (r.work_step + "|" + r.hazard_source + "|" + r.exposure_mechanism).toLowerCase(); return !seen.has(k) && seen.add(k); });
  // A step with fewer than two hazards of its own takes the closest ones the library has for this work.
  for (const step of master ? [...new Set(rows.map(r => r.work_step))] : []) {
    const own = rows.filter(r => r.work_step === step), real = own.filter(r => !FILLER.test(r.hazard_source)).length;
    if (real >= 2) continue;
    const words = new Set(stems(step).filter(w => !PLAIN.has(w)));
    const near = (master.hazards || []).map(h => [stems([h.work_step, h.source, h.mechanism].join(" ")).filter(w => words.has(w)).length, h])
      .filter(([n, h]) => n > 0 && !own.some(r => r.hazard_source === h.source)).sort((a, b) => b[0] - a[0]).slice(0, 2 - real);
    // Nothing close in the library: what is true at the start of any step fills the gap.
    const more = near.map(([, h]) => h);
    for (const g of AT_ANY_STEP) if (real + more.length < 2 && !own.some(r => r.hazard_source === g.source)) more.push(g);
    const at = rows.indexOf(own.at(-1)) + 1;
    rows.splice(at, 0, ...more.map(h => asRow(h, step)));
  }
  // What the client named and the register does not mention gets its own hazard, at the step it belongs to best.
  const steps = [...new Set(rows.map(r => r.work_step))];
  for (const item of missedItems({ hazard_scenarios: rows }, facts)) {
    const hazard = hazardFor(item);
    if (!hazard || !steps.length) continue;
    const words = new Set(stems(item));
    const step = steps.find(s => stems(s).some(w => words.has(w))) || steps[Math.min(1, steps.length - 1)];
    const row = asRow({ ...hazard, source: hazard.source + " (" + item + ")" }, step);
    if (!rows.some(r => r.hazard_source === row.hazard_source)) rows.splice(rows.map(r => r.work_step).lastIndexOf(step) + 1, 0, row);
  }
  for (const r of rows) {
    const source = String(r.hazard_source || "").trim();
    if (source && source.length < 5) r.hazard_source = source + " at the work point";
    r.initial_likelihood = clamp(r.initial_likelihood); r.initial_severity = clamp(r.initial_severity);
    r.residual_likelihood = Math.min(clamp(r.residual_likelihood), r.initial_likelihood);
    r.residual_severity = r.initial_severity >= 4 ? r.initial_severity : Math.min(clamp(r.residual_severity), r.initial_severity);
    // A mechanism of one word ("Fall") is spelled out from its own source and step.
    const low = s => String(s || "").trim().replace(/^\p{Lu}(?=\p{Ll})/u, c => c.toLowerCase());
    if (String(r.exposure_mechanism || "").trim().length < 10 && !empty(r.exposure_mechanism)) r.exposure_mechanism = String(r.exposure_mechanism).trim() + " arising from " + low(r.hazard_source) + " during: " + low(r.work_step);
    if (empty(r.control_owner)) r.control_owner = "Work Supervisor";
    if (empty(r.action_due)) r.action_due = "Before work starts";
    if (empty(r.verification)) r.verification = "Supervisor check and sign-off";
  }
  strengthen(rows);
  doc.hazard_scenarios = rows;
}

export function repair(type, doc, { master = null, facts = {} } = {}) {
  if (!doc || typeof doc !== "object") return doc;
  repairText(doc);
  if (type === "toolbox_talk") for (const h of doc.key_hazards || []) {
    const what = String(h.what_can_happen || "").trim().replace(/\.$/, "");
    if (what && what.length < 15) h.what_can_happen = what + " from " + String(h.hazard || "").trim().replace(/^\p{Lu}(?=\p{Ll})/u, c => c.toLowerCase());
  }
  if (type === "risk_assessment" && Array.isArray(doc.hazard_scenarios)) repairRegister(doc, master, facts);
  return doc;
}

// ---- What is compared with the standard ----
export function check(type, doc, facts = {}) {
  const std = STANDARD[type] || {}, found = [], some = a => a.slice(0, 4).join("; ");
  // Too little
  for (const [key, min] of Object.entries(std.list || {})) if (Array.isArray(doc?.[key]) && doc[key].length < min) found.push("Too little: " + name(key) + " has " + doc[key].length + ", needs at least " + min);
  for (const [key, fields] of Object.entries(std.filled || {})) for (const f of fields) {
    const n = (doc?.[key] || []).filter(r => f in r && empty(r[f])).length;
    if (n) found.push("Too little: " + n + " rows of " + name(key) + " have no " + name(f));
  }
  // Weak
  for (const [key, fields] of Object.entries(std.text || {})) for (const [f, min] of Object.entries(fields)) {
    const n = (doc?.[key] || []).filter(r => typeof r[f] === "string" && r[f].trim() && r[f].trim().length < min).length;
    if (n) found.push("Weak: " + n + " rows of " + name(key) + " say too little under " + name(f));
  }
  const cells = tables(doc);
  const vague = cells.filter(c => VAGUE.test(c));
  if (vague.length > 2) found.push("Weak: vague wording in " + vague.length + " places, such as: " + vague[0].slice(0, 80));
  if (type !== "incident_report" && cells.length > 20 && cells.filter(c => /^\W*(to be confirmed|tbc)\b/i.test(c)).length > cells.length * 0.2) found.push("Weak: a large part of the tables is still to be confirmed");
  // Wrong
  const broken = [];
  texts(JSON.parse(JSON.stringify(doc || {})), s => { if (BROKEN.test(s)) broken.push(s.slice(0, 60)); return s; });
  if (broken.length) found.push("Error: broken text such as " + some(broken));
  // The client's own information must show in the analysis, not only be repeated in the header.
  const missed = missedItems(doc, facts);
  if (missed.length) found.push("Weak: the document says nothing about " + some(missed));
  const rows = type === "risk_assessment" && Array.isArray(doc?.hazard_scenarios) ? doc.hazard_scenarios : [];
  if (rows.length) {
    const steps = [...new Set(rows.map(r => r.work_step))];
    const thin = steps.filter(s => rows.filter(r => r.work_step === s && !FILLER.test(r.hazard_source || "")).length < 2);
    if (thin.length) found.push("Too little: fewer than two real hazards for " + some(thin));
    const soft = rows.filter(r => r.initial_severity >= 4 && !(r.additional_controls || []).some(c => /^(Elimination|Substitution|Engineering):/i.test(c)));
    if (soft.length) found.push("Weak: no engineering control against " + some(soft.map(r => r.hazard_source)));
    const single = rows.filter(r => (r.additional_controls || []).length < 2);
    if (single.length) found.push("Too little: only one control against " + some(single.map(r => r.hazard_source)));
  }
  return found;
}
