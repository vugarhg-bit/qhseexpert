// ISO Compliance Assistant: turns the client's answers into a result (have, missing, improve, keep), a recommendation and a plan.
import { standardsOf } from "./audit-library.js";
import { refreshAssessment } from "../../../ai/app/assess-core.js";
const str = v => typeof v === "string" ? v.trim() : "", list = v => str(v).split(/\s*;\s*|\n+/).map(x => x.trim()).filter(Boolean);
const NAME = { Q: "ISO 9001", E: "ISO 14001", S: "ISO 45001" }, ED = { Q: "ISO 9001:2026", E: "ISO 14001:2026", S: "ISO 45001:2018" };
const FULL = { Q: "ISO 9001 (quality)", E: "ISO 14001 (environment)", S: "ISO 45001 (health and safety)" };
export const ANSWERS = { no: "We do not have it", paper: "Old or only on paper", used: "Used in daily work", proven: "Used, with records", unsure: "Not sure", na: "Does not apply" };
export const MAY_NOT_APPLY = ["design", "contractor", "trace", "calibration", "maintenance"];
const VERDICT = { no: "Create", paper: "Update", used: "Improve", proven: "Keep", unsure: "Find out" };
const EFFORT = { S: "Small (up to 3 days)", M: "Medium (1-2 weeks)", L: "Large (3 weeks or more)" };
const iso = v => /^\d{4}-\d{2}-\d{2}$/.test(str(v)) && !isNaN(Date.parse(str(v))) && new Date(str(v)).toISOString().slice(0, 10) === str(v) ? new Date(str(v)) : null, day = d => d.toISOString().slice(0, 10);
// Facts ticked by the client that speak for a standard.
export const SIGNALS = {
  tender: ["Q", "clients or tenders ask for a certificate"], complaints: ["Q", "complaints or rework are a problem"], suppliers: ["Q", "you depend on suppliers and subcontractors"],
  highrisk: ["S", "work at height, lifting, hot work, energy or chemicals is part of the job"], accident: ["S", "there was an accident or a serious near miss in the last 12 months"], contractors: ["S", "contractors work on your sites"],
  permit: ["E", "you need environmental permits or handle hazardous waste"], neighbours: ["E", "neighbours, authorities or clients ask about your environmental impact"]
};
export function buildAssessment(lib, intake, today = new Date()) {
  const std = standardsOf(intake), ans = Object.fromEntries(list(intake.au_answers).map(x => x.split("=")).filter(([k, v]) => lib.docs[k] && ANSWERS[v] && (v !== "na" || MAY_NOT_APPLY.includes(k)))); if (!std.length) return null;
  const all = Object.keys(lib.docs).filter(k => std.some(s => lib.docs[k][1].includes(s))), keys = all.filter(k => ans[k] !== "na"), na = all.filter(k => ans[k] === "na"); if (!keys.some(k => ans[k] && ans[k] !== "unsure")) return null;
  const goal = str(intake.au_goal), cert = str(intake.au_certificate), sig = list(intake.au_signals).filter(k => SIGNALS[k]), profile = lib.profiles.find(p => p.id === str(intake.library_id));
  const base = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate())), start = iso(intake.au_date) || base, target = iso(intake.au_target), late = !!(target && target <= start);
  const urgent = std.includes("S") && sig.some(k => k === "accident" || k === "highrisk") ? ["hazard", "emergency", "incident"] : [], cap = s => s[0].toUpperCase() + s.slice(1), low = s => s[0].toLowerCase() + s.slice(1);
  const clause = k => { const g = {}; for (const r of lib.core) if (r.d === k && r.m === 1) for (const [s, n] of r.c) if (std.includes(s)) (g[s] = g[s] || new Set()).add(n); return Object.entries(g).map(([s, c]) => NAME[s].slice(4) + ": " + [...c].join(", ")).join("\n"); };
  const rows = keys.map(k => {
    const a = ans[k] || "unsure", g = lib.guide[k], main = lib.core.find(r => r.d === k && r.m === 1 && r.c.some(([s]) => std.includes(s))), i = { no: 0, paper: 1, used: 2, proven: 3 }[a], step = lib.docs[k][2];
    return { no: "", key: k, element: lib.docs[k][0], clauses: clause(k), answer: ANSWERS[a], verdict: VERDICT[a], situation: a === "unsure" || a === "no" ? g.why + "." : a === "paper" ? "Likely problem: " + low(main.g) + ". " + g.why + "." : a === "used" ? "Still to prove with: " + low(main.e) + "." : "No gap by your answer. Keep ready as proof: " + low(main.e) + ".",
      recommendation: a === "unsure" ? "Ask: " + main.q + " Look at: " + low(main.e) + "." : g.do[i] + ".", good: g.good, needed_for_certificate: g.gate ? "Yes" : "Where it applies", effort: a === "proven" ? "Care only" : a === "unsure" ? "Short check" : EFFORT[a === "no" ? g.f : g.f === "L" ? "M" : "S"], owner: lib.aud[main.a], step: String(a === "unsure" || (urgent.includes(k) && a !== "proven") ? 1 : step), urgent: urgent.includes(k) && a !== "proven" ? "yes" : "", due: "" };
  });
  if (target && !late) for (const r of rows) if (r.verdict !== "Keep") r.due = day(new Date(+start + (target - start) * [0, .25, .5, .75, .9][Number(r.step)]));
  // Recommendation: which standards fit, single or integrated, and which route.
  const need = s => sig.filter(k => SIGNALS[k][0] === s), better = [];
  for (const s of ["Q", "E", "S"]) { const w = need(s).map(k => SIGNALS[k][1]); if (std.includes(s) && w.length) better.push(FULL[s] + " fits you: " + w.join("; ") + "."); else if (std.includes(s)) better.push(FULL[s] + " is in your plan. You did not tick a reason for it; check whether a client, a law or a real risk asks for it."); else if (w.length) better.push("Consider " + FULL[s] + " as well: " + w.join("; ") + "."); }
  if (std.length > 1) better.push("Build one integrated system, not " + (std.length === 2 ? "two" : "three") + " separate ones: scope, policy, document control, internal audit, corrective action and management review are shared.");
  if (cert === "old9001" && std.includes("Q")) better.push("Your ISO 9001:2015 certificate needs a transition to the 2026 edition. Certification bodies state the last day as 30 September 2029. Combine it with a planned surveillance or recertification audit.");
  if (cert === "old14001" && std.includes("E")) better.push("Your ISO 14001:2015 certificate needs a transition to the 2026 edition. Certification bodies state the deadline as April 2029. Combine it with a planned audit.");
  if (cert === "expired") better.push("Your certificate has expired. Ask the certification body whether it can be restored or whether a new initial audit is needed before you promise a certificate to a client.");
  if (/^(10|1-10)$/.test(str(intake.au_employees))) better.push("With up to 10 people keep it small: a few short documents and live registers are enough. Do not buy a large set of procedures.");
  if (goal === "client") better.push("The client needs proof soon: ask in writing whether a signed action plan and an audit date are accepted until the certificate is issued.");
  if (goal === "improve") better.push("You can use the standard without a certificate. Start with the points that cost you money or put people at risk, and decide on certification later.");
  const doc = { audit_mode: "assess", title: "ISO Compliance Result and Action Plan - " + (str(intake.project) || "the company"), purpose_scope: "Result based on the answers given by " + (str(intake.project) || "the company") + (profile ? " (" + profile.name.toLowerCase() + ")" : "") + (str(intake.au_employees) ? ", " + str(intake.au_employees) + " people" : "") + ". Standards: " + std.map(s => ED[s]).join(", ") + ". Nothing was checked on site.",
    client_description: str(intake.au_notes), standards: std.map(s => ED[s]), what_is_better: better, assessment_rows: rows, result: {}, first_steps: [], certification_view: [],
    assumptions: [...(na.length ? ["Marked by you as not applicable: " + na.map(k => low(lib.docs[k][0])).join(", ") + ". Write the reason in the scope statement"] : []), ...(urgent.length ? ["Points that protect people were moved to the first step because of the risks you ticked"] : []), "The result repeats your own answers; an auditor may see it differently after looking at records", "Effort is a planning assumption for one responsible person and depends on size and number of sites", ...(target && !late ? ["Due dates are spread between " + day(start) + " and your target date " + day(target)] : [])],
    missing_information: [...(!target ? ["Target date, so that due dates can be set"] : []), ...(late ? ["The target date is not later than the start date; correct it"] : []), ...(!str(intake.location) ? ["Sites and shifts in scope"] : []), ...(rows.some(r => r.verdict === "Find out") ? ["Answers marked not sure: " + rows.filter(r => r.verdict === "Find out").map(r => r.element.toLowerCase()).join(", ")] : [])],
    review_checks: ["Check the strong points too: ask for two recent records for each", "Compare clause numbers with your own copy of the standard", "Run the gap analysis checklist on site before you book the certification audit"],
    references_and_basis: [...std.map(s => ED[s]), "ISO 19011 guidelines for auditing management systems"] };
  return { doc: refreshAssessment(doc), std, profile };
}
