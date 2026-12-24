// ISO gap analysis and internal audit engine: builds the plan and the checklist from the encrypted question library (no model call).
import { AUDIT_LIBRARY_ENC } from "./audit-library-data.js";
import { refreshAudit } from "../../../ai/app/audit-core.js";
let cache = null;
// Wording of the question library that assumed a man.
export const neutral = text => text.replace(/\bbefore he opened\b/g, "before they opened").replace(/\bask of him\b/g, "ask of them").replace(/\bat his site\b/g, "at their site");
const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
export async function getAuditLibrary(env) {
  if (cache) return cache;
  if (!env.AI_DC_LIBRARY_KEY) return null;
  try {
    const raw = b64(AUDIT_LIBRARY_ENC), key = await crypto.subtle.importKey("raw", b64(env.AI_DC_LIBRARY_KEY), "AES-GCM", false, ["decrypt"]);
    return cache = JSON.parse(neutral(new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: raw.slice(0, 12) }, key, raw.slice(12)))));
  } catch (e) { console.error("audit library decrypt failed", String(e).slice(0, 200)); return null; }
}
const str = v => typeof v === "string" ? v.trim() : "";
const list = v => str(v).split(/\s*;\s*|\n+/).map(x => x.trim()).filter(Boolean);
const NAME = { Q: "ISO 9001", E: "ISO 14001", S: "ISO 45001" }, NEW = { Q: "2026", E: "2026", S: "2018" }, OLD = { Q: "2015", E: "2015", S: "2018" };
export const standardsOf = intake => { const t = str(intake.au_standards); return ["Q", "E", "S"].filter(k => t.includes(NAME[k].slice(4))); };
const editions = intake => /2015/.test(str(intake.au_edition)) ? OLD : NEW;
// Clause numbers of the earlier editions for companies still certified to them.
const OLD_CLAUSE = { Q: { "6.1.1": "6.1", "6.1.2": "6.1", "6.1.3": "6.1", "10.1": "10.3" }, E: { "6.1.4": "6.1.1", "6.1.5": "6.1.4", "6.3": "", "10.1": "10.3" }, S: {} };
const PRI = { H: "High", M: "Medium", L: "Low" }, STEP = ["", "Foundation", "Planning", "Operation", "Checking and improvement"];
const iso = v => { const m = str(v).match(/^(\d{4})-(\d{2})-(\d{2})$/); if (!m) return null; const d = new Date(Date.UTC(+m[1], m[2] - 1, +m[3])); return d.toISOString().slice(0, 10) === m[0] ? d : null; };
const day = d => d.toISOString().slice(0, 10);

export function buildAudit(lib, intake, templateId, today = new Date()) {
  const std = standardsOf(intake); if (!std.length) return null;
  const mode = templateId === "AU-02" ? "audit" : "gap", transition = templateId === "AU-03", ed = editions(transition ? {} : intake), old = ed === OLD;
  const profile = lib.profiles.find(p => p.id === str(intake.library_id)) || null;
  const picked = list(intake.au_areas).filter(a => lib.areas[a]), areas = transition ? [] : picked.length ? picked : profile ? profile.areas : [];
  const known = new Set(list(intake.au_docs).filter(k => lib.docs[k])), stated = str(intake.au_docs_known) === "yes" && mode === "gap" && !transition;
  const clauses = r => { const g = {}; for (const [s, n] of r.c) { if (!std.includes(s)) continue; const c = old ? OLD_CLAUSE[s][n] ?? n : n; if (c) (g[s] = g[s] || new Set()).add(c); } return Object.entries(g).map(([s, c]) => NAME[s].slice(4) + ": " + [...c].join(", ")).join("\n"); };
  const start = iso(intake.au_date), target = iso(intake.au_target), from = start || new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
  const late = !!(target && target <= from), due = step => target && !late ? day(new Date(+from + (target - from) * [0, .3, .5, .75, .9][step])) : "";
  // Questions for a function join the site area that the same people run.
  const home = {}; for (const a of areas) home[lib.areas[a].a] = home[lib.areas[a].a] || lib.areas[a].name;
  const mk = (r, area, isCore) => {
    const clause = clauses(r); if (!clause || (old && r.o) || (transition && !r.n && !["audit", "review"].includes(r.d)) || (old && r.n === 1 && r.c.every(([s, n]) => s !== "S" && OLD_CLAUSE[s][n] === "" || !std.includes(s)))) return null;
    if (transition && r.c.every(([s]) => s === "S" || !std.includes(s))) return null;
    const step = lib.docs[r.d][2], absent = stated && isCore && !known.has(r.d), miss = absent && r.m === 1;
    return { no: "", area: area || home[r.a] || lib.aud[r.a], clauses: clause, topic: r.t + (r.n === 2 ? " (2024 amendment)" : r.n === 1 && !old ? " (2026 edition)" : ""), question: r.q, evidence: r.e, typical_gap: r.g, priority: PRI[r.p], result: miss ? "Missing" : "Not assessed", finding: miss ? "Client stated that this is not in place: " + lib.docs[r.d][0].toLowerCase() + "." : absent ? "Not in place according to the client: " + lib.docs[r.d][0].toLowerCase() + ". Check on site what is done in practice." : stated && isCore ? "Client stated that it exists. Verify content and use." : "", action: mode === "gap" ? r.x : "", owner: mode === "gap" ? lib.aud[r.a] : "", due: mode === "gap" ? due(step) : "", step: String(step) };
  };
  const rows = [...lib.core.map(r => mk(r, "", true)), ...areas.flatMap(a => lib.areas[a].rows.map(r => mk(r, lib.areas[a].name, false))), ...list(intake.au_questions).map(q => ({ no: "", area: "Client's own questions", clauses: "Client", topic: "Added by the client", question: q, evidence: "To be agreed with the client", typical_gap: "", priority: "Medium", result: "Not assessed", finding: "", action: "", owner: "", due: "", step: "3" }))].filter(Boolean);
  // A new-edition topic can repeat the same clause pair; keep one row per question.
  const seen = new Set(), checklist = rows.filter(r => !seen.has(r.question) && seen.add(r.question));
  if (!checklist.length) return null;
  const company = str(intake.project) || "the company", stdNames = std.map(k => NAME[k] + ":" + ed[k]);
  const doc = {
    audit_mode: mode, title: (transition ? "Transition Gap Analysis" : mode === "audit" ? "Internal Audit Plan, Checklist and Report" : "ISO Gap Analysis") + " - " + company,
    purpose_scope: (transition ? "Compares the current system of " + company + " with the changes in the 2026 editions of " + std.filter(k => k !== "S").map(k => NAME[k]).join(" and ") : mode === "audit" ? "Checks whether the management system of " + company + " meets the standard and its own rules and whether it works in practice" : "Shows what " + company + " already has, what is missing and in which order to close the gaps before certification") + ". Standards: " + stdNames.join(", ") + "." + (areas.length ? " Areas: " + areas.map(a => lib.areas[a].name).join(", ") + "." : "") + (str(intake.location) ? " Site: " + str(intake.location) + "." : "") + (str(intake.au_employees) ? " People in scope: " + str(intake.au_employees) + "." : ""),
    audit_criteria: [...stdNames, "The company's own policies, procedures and work instructions", "Legal, contract and permit conditions that apply to the site (to be listed by the company)"],
    audit_method: ["Start at the workplace, then compare what you see with the documents", "Ask open questions and let the person show the evidence", "Take samples from different months, shifts and people; widen the sample when something is wrong", "Write the fact, the place, the document number and the date; no names in the finding", "Auditors do not audit their own work"],
    grading_guide: mode === "audit" ? ["Major nonconformity: a requirement is not covered at all, or the failure puts product, people, environment or legal compliance at risk", "Minor nonconformity: a single or limited failure in a system that otherwise works", "Opportunity for improvement: the requirement is met but can work better; no obligation", "Conforms: evidence was seen and recorded"] : ["Meets: the rule exists, people use it and records prove it", "Partly meets: a rule or a record exists, but not both, or it is not used everywhere", "Missing: no rule and no evidence", "Not applicable: does not apply; write the reason"],
    audit_plan: planSessions(checklist, lib, start), document_status: std.length ? Object.entries(lib.docs).filter(([, d]) => std.some(s => d[1].includes(s)) && !transition).map(([k, d]) => ({ document: d[0], step: STEP[d[2]], stated: stated ? (known.has(k) ? "Exists (stated by the client)" : "Missing (stated by the client)") : "To be checked", due: mode === "gap" && !(stated && known.has(k)) ? due(d[2]) : "" })) : [],
    transition_steps: transition ? ["Buy the new edition; do not work from summaries", ...(std.includes("Q") ? ["ISO 9001: certification bodies state that certificates to the 2015 edition end after 30 September 2029, and that first certificates are issued only to the 2026 edition from 31 March 2028"] : []), ...(std.includes("E") ? ["ISO 14001: certification bodies state that certificates to the 2015 edition end in April 2029"] : []), ...(std.includes("S") ? ["ISO 45001: the 2018 edition is still current, a new edition is in preparation; no transition is needed now"] : []), "Close the gaps below and update clause numbers in procedures, forms and audit checklists", "Train internal auditors and process owners on the changes", "Run one internal audit and one management review against the new edition", "Agree the transition audit date with your certification body"] : [],
    checklist_rows: checklist,
    conclusion: "To be completed by the lead auditor after the closing meeting",
    assumptions: ["Questions come from an expert-reviewed library" + (profile ? " for: " + profile.name : "") + "; mark a row not applicable where it does not fit", "Times in the plan are a proposal and depend on site size and shifts", ...(mode === "gap" && target && !late ? ["Due dates are spread between " + day(from) + " and the target date " + day(target)] : [])],
    missing_information: [...(!str(intake.location) ? ["Address of the site and shifts in scope"] : []), ...(!str(intake.au_employees) ? ["Number of people in scope"] : []), ...(!start ? ["Date of the " + (mode === "audit" ? "audit" : "analysis")] : []), ...(mode === "gap" && !target ? ["Target date for certification or transition"] : []), ...(old && std.some(k => k !== "S") ? ["Why the earlier edition was chosen: " + std.filter(k => k !== "S").map(k => NAME[k] + ":2026").join(" and ") + (std.filter(k => k !== "S").length > 1 ? " have" : " has") + " replaced it. For a first certification, work with the current edition"] : []), ...(late ? ["The target date is not later than the start date; correct one of them"] : []), "Names of the auditors and of the persons to interview", ...(mode === "gap" && !stated && !transition ? ["Which documents already exist and are in use"] : [])],
    review_checks: ["Check every clause reference against your own copy of the standard", "Confirm that the auditors are independent of the areas they audit"],
    references_and_basis: [...stdNames, "ISO 19011 guidelines for auditing management systems"]
  };
  return { doc: refreshAudit(doc), mode, std, areas, profile, stdNames };
}
function planSessions(rows, lib, start) {
  const order = ["TM", "MR", "HS", "EN", "HR"].map(k => lib.aud[k]), names = [...new Set(rows.map(r => r.area))].sort((a, b) => { const x = order.indexOf(a), y = order.indexOf(b); return (x < 0 ? 9 : x) - (y < 0 ? 9 : y); });
  const out = []; let d = 1, t = 540; const hm = m => String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
  const dayName = () => start ? day(new Date(+start + (d - 1) * 864e5)) : "Day " + d;
  const add = (len, area, who, topics) => { if (t < 810 && t + len > 750) { t = 810; } if (t + len > 1020) { d++; t = 540; } out.push({ day: dayName(), time: hm(t) + "-" + hm(t + len), area, auditee: who, topics }); t += len; };
  add(30, "Opening meeting", "Management and area leads", "Scope, plan, safety rules, confidentiality");
  for (const n of names) {
    const r = rows.filter(x => x.area === n), a = Object.values(lib.areas).find(x => x.name === n), who = a ? lib.aud[a.a] : /own questions/.test(n) ? "To be agreed" : n; let left = r.length * 8, part = 0; const tp = [...new Set(r.map(x => x.topic.replace(/ \((2026 edition|2024 amendment)\)$/, "")))];
    const parts = Math.ceil(left / 90), size = Math.ceil(tp.length / parts);
    for (; part < parts; part++) add(Math.max(30, Math.ceil(left / parts / 30) * 30), n + (parts > 1 ? " (" + (part + 1) + "/" + parts + ")" : ""), who, tp.slice(part * size, (part + 1) * size).join("; "));
  }
  add(30, "Auditor review", "Audit team", "Compare notes, agree findings, prepare the summary"); add(30, "Closing meeting", "Management and area leads", "Findings, questions, next steps and dates");
  return out;
}
export function auditChunks(built, size = 14, max = 10) {
  const n = Math.max(size, Math.ceil(built.doc.checklist_rows.length / max)), out = [];
  for (const r of built.doc.checklist_rows) { const l = out[out.length - 1]; if (l && l.length < n) l.push(r); else out.push([r]); }
  return out;
}
