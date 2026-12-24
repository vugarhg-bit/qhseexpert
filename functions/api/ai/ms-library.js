import { stepMatch } from "./ra-lock.js";
// Method statement engine: writes the document from the encrypted template library (no model call).
// A method statement explains the work: method, stages, plant, materials, control points and records. Hazards stay in the risk assessment.
import { MS_LIBRARY_ENC } from "./ms-library-data.js";
import { fixMsLibrary } from "./ms-library-fixes.js";
import { activitiesFor, ACCEPTANCE } from "./method-actions.js";
import { english, isAdminStep } from "./step-words.js";
import { equipmentInfo, equipmentSchedule, isEquipment, siteSetup, standardsIn } from "./method-equipment.js";
let cache = null;
const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
export async function getMsLibrary(env) {
  if (cache) return cache;
  if (!env.AI_MS_LIBRARY_KEY) return null;
  try {
    const raw = b64(MS_LIBRARY_ENC), key = await crypto.subtle.importKey("raw", b64(env.AI_MS_LIBRARY_KEY), "AES-GCM", false, ["decrypt"]);
    cache = fixMsLibrary(JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: raw.slice(0, 12) }, key, raw.slice(12)))));
    return cache;
  } catch (e) { console.error("ms library decrypt failed", String(e).slice(0, 200)); return null; }
}
const cap = s => { s = String(s || "").trim(); return s ? s[0].toUpperCase() + s.slice(1) : s; };
const dot = s => { s = cap(s); return s && !/[.!?]$/.test(s) ? s + "." : s; };
const norm = s => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const STOP = new Set("the and for with from into out of to a an in on or at by work works area equipment prepare plan complete close".split(" "));
const stems = s => new Set(norm(s).split(" ").filter(w => w.length > 2 && !STOP.has(w)).map(w => w.replace(/(ations?|ings?|ion|ed|es|s)$/, "").slice(0, 7)));
const overlap = (a, b) => { let n = 0; for (const x of a) if (b.has(x)) n++; return n; };
// Everyday words of any job: alone they do not link a written step to a stage of the template.
const COMMON = stems("clean prepare check inspect remove final complete site work area team equipment client daily close");
// Template by the chosen type of work, or by the wording of the task when the user typed their own.
export function pickMsTemplate(lib, intake) {
  if (!lib) return null;
  const id = String(intake.library_id || ""); if (lib[id]) return { id, ...lib[id] };
  if (id) return null;
  const words = stems(intake.task), all = stems(intake.task + " " + intake.work_steps); let best = null, top = 0;
  for (const [k, t] of Object.entries(lib)) { const name = stems(k.replace(/_/g, " ")), hit = overlap(name, words); if (!hit) continue; const score = hit / name.size + overlap(stems(t.stages.map(s => s.title).join(" ")), all) / 40; if (score > top) { top = score; best = k; } }
  return top >= 0.6 ? { id: best, ...lib[best] } : null;
}
// Short text of the actions for matching, the field version and the order lock; actions hold the full text.
const shortOf = s => s.short || s.actions;
export const stageOf = (tpl, method) => (tpl?.stages || []).findIndex(s => [s.actions[0], shortOf(s)[0]].some(a => String(method).includes("1. " + String(a).slice(0, 60))));
// Links the user's step list to template stages in order; a step without a matching stage gets actions from the operation bank.
function matchStages(tpl, stepList) {
  const used = new Set(), exact = stepList.map(st => { const i = tpl.stages.findIndex((s, k) => !used.has(k) && norm(s.title) === norm(st)); if (i >= 0) used.add(i); return i; });
  return stepList.map((st, i) => {
    if (exact[i] >= 0) return tpl.stages[exact[i]];
    const a = stems(english(st)); let best = -1, top = 0;
    tpl.stages.forEach((s, k) => { if (used.has(k)) return; const title = overlap(a, stems(s.title)), body = overlap(a, stems(shortOf(s).join(" "))); const pos = 1 - Math.abs(k / Math.max(tpl.stages.length - 1, 1) - i / Math.max(stepList.length - 1, 1)); const own = [...a].some(w => !COMMON.has(w) && stems(s.title).has(w)) || title >= 2 || body >= 3; const score = own ? title * 1.0 + body * 0.35 + pos * 0.6 : 0; if (score > top) { top = score; best = k; } });
    if (best >= 0 && top >= 1.2) { used.add(best); return tpl.stages[best]; }
    return null;
  });
}
// A step the chosen template does not have may be a stage of another work's template. Only a close match counts.
export function borrowStages(lib, tpl, stepList) {
  const out = new Map();
  if (!lib || !tpl) return out;
  const matched = matchStages(tpl, stepList);
  stepList.forEach((st, i) => {
    if (matched[i] || isAdminStep(st)) return;
    const en = english(st), words = stems(en);
    let best = null;
    for (const [work, other] of Object.entries(lib)) for (const stage of other.stages || []) {
      const shared = overlap(words, stems(stage.title)), score = stepMatch(en, stage.title);
      if (shared >= 2 && score >= 0.6 && (!best || score > best.score)) best = { score, work, stage };
    }
    if (best) out.set(st, best);
  });
  return out;
}
// Types of work without their own template: the reviewed step notes of the risk library plus the operation bank.
export function templateFromMaster(m) {
  if (!m) return null;
  const ms = m.ms || { steps: [], res: [] }, titles = (m.steps || []).map(s => typeof s === "object" ? s.step : s), roles = [...new Set(ms.steps.map(s => s.role).filter(Boolean))];
  return {
    id: m.id, approach: m.profile?.method || "The work is done in the stages below, in order; each stage is accepted before the next one starts.",
    crew: (roles.length ? roles : ["Work Supervisor"]).map(r => [r, ""]), equipment: (ms.res || []).filter(isEquipment).map(cap), materials: [], standards: m.references?.length ? m.references : ["Client specification"],
    data: ["Work order and location", "Drawing or procedure numbers", "Quantities", "Equipment numbers", "Acceptance limits"],
    stages: titles.map((t, i) => { const x = ms.steps[i] || {}, op = activitiesFor(t, x.method)[0]; return { title: t, role: x.role || roles[0] || "Work Supervisor", actions: [...String(x.method || "").split(/(?<=[.!?])\s+/).filter(Boolean), ...(op ? op.acts.slice(1, 6) : [])], accept: (op && ACCEPTANCE[op.id]) || "Result accepted by the supervisor", record: x.check || "Supervisor inspection recorded", point: x.hold ? "H " + (x.role || "Work Supervisor") : "S" }; })
  };
}
// A step of the client that is only paperwork or photographs, without a stage in the template.
const PAPERWORK = ["Take photographs and readings only from a safe position, after the supervisor confirms that the area is safe; in a classified area use an approved camera", "Record what was done, what was found, the materials used and the test results on the job forms", "Mark each photograph with the date, place and equipment tag and attach it to the record", "List open items, defects and near misses with an owner and a date", "Hand the signed records to the supervisor for the job file"];
const POINT = { H: r => "HOLD POINT: work stops until released in writing by the " + r, W: r => "WITNESS POINT: " + r + " is invited; work continues if the witness does not attend after notice", S: () => "Surveillance by the supervisor; no formal hold" };
export function buildMsDocument(tpl, intake, stepList, { ppe = [], hazards = null, format = "MS-01", borrowed = new Map() } = {}) {
  const str = v => String(v || "").trim(), task = str(intake.task) || cap(tpl.id.replace(/_/g, " ")), loc = str(intake.location), cond = str(intake.conditions);
  const permits = str(intake.permits).split(/\s*[;\n]\s*/).filter(Boolean), supplied = str(intake.equipment).split(/\s*[;,\n]\s*/).filter(x => x.length > 2);
  const matched = matchStages(tpl, stepList), crewLead = tpl.crew[0][0], leads = {};
  const equip = [...supplied, ...tpl.equipment.filter(e => !supplied.some(x => norm(x) === norm(e)))];
  const seq = stepList.map((st, i) => {
    const s = matched[i] || borrowed.get(st)?.stage, ops = activitiesFor(st), paper = !s && isAdminStep(st), own = s || paper ? null : ops[0];
    const actions = s ? (format === "MS-02" && s.key ? [...(s.key.length > 2 ? s.key : [0, 1, 2]).map(k => shortOf(s)[k]), ...(s.short ? s.short.slice(-1) : [])] : s.actions) : own ? own.acts : paper ? PAPERWORK : ["Confirm the scope of \u201c" + st + "\u201d with the supervisor and the drawing", "Carry out the step in the agreed order with the equipment listed", "Check the result against the drawing or specification and record it"];
    const role = s ? s.role : crewLead, text = stems(english(st) + " " + (s ? shortOf(s) : actions).join(" ")), kinds = new Set(ops.map(k => k.id)), at = s ? tpl.stages.indexOf(s) + 1 : 0;
    (leads[role] = leads[role] || []).push(i + 1);
    const need = equip.map(e => ({ e, n: at && tpl.uses?.[e] ? (tpl.uses[e].includes(at) ? 50 : 0) : overlap(stems(e), text) * 2 + ((equipmentInfo(e)?.kinds || []).some(k => kinds.has(k)) ? 1 : 0) })).filter(x => x.n > 0).sort((a, b) => b.n - a.n).slice(0, 8).map(x => x.e);
    const hz = hazards && hazards[i] ? hazards[i] : [];
    const [, code, who] = /^([HWS])\s*(.*)$/.exec(s ? s.point : "S") || [, "S", ""];
    return {
      step: st, method: actions.map((a, n) => (n + 1) + ". " + dot(a)).join("\n"), responsible_role: role, resources: need.length ? need : ["Drawings, checklist and measuring tools for this stage"],
      acceptance: dot(paper ? "Records complete, signed and filed" : s ? s.accept : own ? ACCEPTANCE[own.id] || "Result accepted by the supervisor" : "Result accepted by the supervisor"),
      hold_points: [POINT[code](who || crewLead)], verification: s ? s.record : "Supervisor inspection recorded",
      prerequisites: [i ? "Stage " + i + " accepted" : "Documents, permits and crew briefing complete"],
      permits_isolations: permits.length ? permits : ["To be confirmed with the area authority"],
      hazards_controls: hz.length ? hz : ["See the risk assessment for this stage"]
    };
  });
  // Every listed item belongs to at least one stage: leftovers go where their purpose fits best.
  for (const e of tpl.equipment) if (!seq.some(s => s.resources.some(x => norm(x) === norm(e)))) {
    const w = stems(equipmentInfo(e)?.use || e); let best = -1, top = 0;
    seq.forEach((s, i) => { const n = overlap(w, stems(english(s.step) + " " + s.method)); if (n > top) { top = n; best = i; } });
    if (best >= 0) { if (/^Drawings, checklist/.test(seq[best].resources[0])) seq[best].resources = []; seq[best].resources.push(e); }
  }
  const useOf = name => seq.map((s, i) => s.resources.some(x => norm(x) === norm(name)) ? i + 1 : 0).filter(Boolean);
  const schedule = equipmentSchedule(tpl.equipment, useOf, supplied, true);
  const crewIn = str(intake.people), site = siteSetup({ location: loc, conditions: cond, items: schedule.map(x => x.item) });
  const named = standardsIn([...schedule.map(x => x.requirement), ...seq.map(s => s.method + " " + s.acceptance), ...site].join(" ")).filter(x => !tpl.standards.some(y => y.includes(x)));
  const dropped = tpl.stages.filter(s => !matched.includes(s)).map(s => s.title);
  const lift = /crane|hoist|lift/i.test(tpl.equipment.join(" "));
  const general = stepList.filter((st, i) => !matched[i] && !activitiesFor(st)[0] && !isAdminStep(st));
  return {
    title: "Method Statement - " + task,
    purpose_scope: "This method statement describes how the following work will be carried out: " + task + (loc ? ", at " + loc : "") + ". It covers " + stepList.length + " stages, from \u201c" + stepList[0] + "\u201d to \u201c" + stepList[stepList.length - 1] + "\u201d. Work outside this scope needs a revised method statement.",
    activity_summary: tpl.approach,
    responsibilities: tpl.crew.map(([r, d]) => { const k = Object.keys(leads).find(x => norm(r).includes(norm(x)) || norm(x).includes(norm(r.replace(/\s*\(.*$/, "")))); const l = k ? "leads stage" + (leads[k].length > 1 ? "s " : " ") + leads[k].join(", ") : ""; return r + (d || l ? ": " : "") + [d, l].filter(Boolean).join("; "); }).concat(crewIn ? ["Crew size as supplied: " + crewIn.replace(/^a crew of /i, "") + ". Combine roles or add people so that every role above is covered"] : []),
    job_data: tpl.data.map(cap),
    site_setup: site,
    prerequisites: ["Drawings, specifications and procedures at the latest approved revision are at the work point", "Risk assessment and this method statement approved and briefed; every crew member has signed", "Equipment and materials inspected against the tables in this document", "Permits valid for this work, place and time"],
    permits_isolations: permits.length ? permits : ["Not supplied; confirm permit and isolation requirements with the area authority before work"],
    equipment_schedule: schedule,
    materials: (tpl.materials || []).map(([item, req]) => ({ item: cap(item), requirement: cap(req || "As the approved drawing or specification") })),
    technical_requirements: (tpl.limits || []).map(([parameter, requirement, source]) => ({ parameter, requirement, source })),
    work_sequence: seq,
    ppe_schedule: ppe,
    risk_assessment_reference: ["Risk assessment no.: to be entered. Hazards, risk ratings and controls for each stage are in that document and are briefed together with this method statement"],
    emergency: str(intake.emergency) ? "Arrangements confirmed: " + str(intake.emergency) : "Site emergency plan applies; assembly point, first aider and contact numbers to be entered before issue",
    change_control: ["Stop if the work cannot be done as written, or if conditions, equipment or design change", "The supervisor and the author agree the change; hold point owners approve it in writing", "Issue the new revision and brief the crew again before work continues"],
    handover: ["All stages accepted, hold and witness points signed", "Test, inspection and material records collected in one file", "As-built changes marked on the drawings", "Equipment, tools and waste removed; area accepted by its owner"],
    attachments: ["Drawing or sketch with work area, plant positions, access and storage", "Risk assessment", ...(lift ? ["Lift plan"] : []), "Permits and certificates", "Equipment certificates and operator licences", "Inspection and test records for the hold and witness points"],
    references_and_basis: [...tpl.standards, ...named.slice(0, 14)],
    assumptions: ["Method, crew, equipment and materials are proposed from an expert template and must be checked against the actual job", "Standards apply in the edition and with the national rules in force at the site; the client's specification takes priority", ...(cond ? ["Site conditions as supplied: " + cond] : [])],
    missing_information: ["Job data in section 2: enter the values before issue", ...(supplied.length ? [] : ["Actual equipment, capacities and certificate numbers"]), ...(loc ? [] : ["Site and work area"]), "Names of the crew and hold point owners", ...(general.length ? ["Stages with general actions only; write their method before issue: " + general.join("; ")] : []), ...(dropped.length ? ["Template stages left out of your step list; confirm that they are not needed: " + dropped.join("; ")] : [])],
    review_checks: ["Competent person has walked the stages at the work location", "Equipment, materials and job data checked against drawings and certificates", "Hold and witness points agreed with the client", "Risk assessment covers every stage"]
  };
}
// Values the user entered for this job ("Label: value" separated by " || ").
export const jobValues = intake => String(intake.job_values || "").split(/\s*\|\|\s*|\n+/).map(x => { const k = x.indexOf(": "); return k > 0 ? [x.slice(0, k).trim(), x.slice(k + 2).trim()] : ["", ""]; }).filter(([k, v]) => k && v);
const CHECK = /^(check|measure|test|verify|inspect|confirm|survey|prove|compare|calibrate|record|witness|examine)\b/i;
const actionsOf = row => String(row.method || "").split(/\n+/).map(x => x.replace(/^\s*\d+[.)]\s*/, "").trim()).filter(Boolean);
const listText = v => Array.isArray(v) ? v.join(" ") : String(v || "");
const pointOf = row => { const t = listText(row.hold_points); return /\bhold\b(?!s)/i.test(t) && !/no formal hold/i.test(t) ? "H" : /witness/i.test(t) ? "W" : "S"; };
const ownerOf = row => (/released[^.;]* by (?:the )?([A-Z][^.;:,]{2,50})/.exec(listText(row.hold_points)) || /(?:POINT: )([^.;:,]{3,50}?) is invited/.exec(listText(row.hold_points)) || [])[1] || "";
// Adds the parts that depend on the chosen format and on the job values. Works for library and Claude documents.
export function finaliseMs(doc, format, intake) {
  const rows = (Array.isArray(doc.work_sequence) ? doc.work_sequence : []).filter(x => x && typeof x === "object"); if (!rows.length) return doc;
  doc.method_format = format;
  const values = jobValues(intake), data = (Array.isArray(doc.job_data) ? doc.job_data : []).map(String), perStage = {};
  for (const [k, v] of values) {
    const i = data.findIndex(x => norm(x.split(": ")[0]) === norm(k)); if (i >= 0) data[i] = k + ": " + v; else data.push(k + ": " + v);
    const w = stems(k); let best = 0, top = 0;
    rows.forEach((r, n) => { const x = overlap(w, stems(r.step)) * 2 + overlap(w, stems(r.method)); if (x > top) { top = x; best = n; } });
    (perStage[best] = perStage[best] || []).push(k + ": " + v);
  }
  doc.job_data = data;
  for (const [n, list] of Object.entries(perStage)) { const a = actionsOf(rows[n]); if (!/^Values for this job/.test(a[0])) rows[n].method = ["Values for this job: " + list.join("; ") + ".", ...a].map((x, i) => (i + 1) + ". " + x).join("\n"); }
  if (values.length && Array.isArray(doc.missing_information)) {
    const open = data.filter(x => !/: \S/.test(x)).map(x => x.replace(/:\s*$/, ""));
    doc.missing_information = [...(open.length ? ["Job data still open: " + open.join("; ")] : []), ...doc.missing_information.filter(x => !/^Job data/.test(x))];
  }
  if (format !== "MS-02") doc.programme = rows.map((r, i) => ({ stage: str1(r.step), responsible_role: str1(r.responsible_role), depends_on: i ? "Stage " + i : "Permit and briefing", duration_days: "", planned_start: i ? "" : str1(intake.start_date) }));
  if (format === "MS-03") {
    const limits = (Array.isArray(doc.technical_requirements) ? doc.technical_requirements : []).filter(x => x && x.parameter), of = rows.map(() => []);
    for (const l of limits) { const w = stems(l.parameter), all = stems(l.parameter + " " + l.requirement); let best = -1, top = 0; rows.forEach((r, i) => { const x = overlap(w, stems(r.step)) * 3 + overlap(w, stems(r.method + " " + r.acceptance)) * 2 + overlap(all, stems(r.method)) * 0.4; if (x > top) { top = x; best = i; } }); if (best >= 0 && top >= 2) of[best].push(l); }
    doc.inspection_test_plan = rows.map((r, i) => {
      const checks = actionsOf(r).filter(a => CHECK.test(a)).slice(0, 5), code = pointOf(r), owner = ownerOf(r), client = /client|company|third|owner|authority/i.test(owner);
      return { stage: str1(r.step), inspections: checks.length ? checks : ["Inspect the finished stage and review the record: " + str1(r.verification).replace(/^([A-Z])(?=[a-z])/, c => c.toLowerCase())], criteria: [str1(r.acceptance), ...of[i].map(l => l.parameter + ": " + l.requirement)].filter(Boolean), reference: [...new Set(of[i].map(l => l.source))].join("; ") || "Approved drawing and specification", record: str1(r.verification), contractor_point: code, client_point: code === "H" ? (client ? "H" : "W") : code === "W" ? "W" : "R" };
    });
    const lead = str1((doc.responsibilities || [])[0]).split(/[:(]/)[0].trim() || "Work Supervisor";
    doc.responsibility_matrix = rows.map(r => ({ stage: str1(r.step), carries_out: str1(r.responsible_role), checks: str1(r.responsible_role) === lead ? "QC Inspector or a second competent person" : lead, releases: ownerOf(r) || lead, receives_record: "Client representative" }));
  }
  return doc;
}
const str1 = v => String(v ?? "").trim();
