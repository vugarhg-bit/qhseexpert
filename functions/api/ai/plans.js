// HSE Plan and Emergency Response Plan for every subscription: built from the reviewed libraries, no model call.
import { PLANS_LIBRARY_ENC } from "./plans-library-data.js";
import { getMaster, generalControls } from "./library.js";
import { pickHazards } from "./toolbox.js";
import { PL_PERMITS, PL_ROLE, PL_SHIFT, PL_HAVE, PL_PEOPLE } from "../../../ai/app/plans-core.js";
let cache = null;
const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function getPlans(env) {
  if (cache) return cache;
  if (!env.AI_PLANS_KEY) return null;
  try {
    const raw = b64(PLANS_LIBRARY_ENC), key = await crypto.subtle.importKey("raw", b64(env.AI_PLANS_KEY), "AES-GCM", false, ["decrypt"]);
    cache = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: raw.slice(0, 12) }, key, raw.slice(12))));
    return cache;
  } catch (e) { console.error("plans library decrypt failed", String(e).slice(0, 200)); return null; }
}
export async function plansReady(env) { return !!(await getPlans(env))?.rules; }
const str = (v, n = 300) => typeof v === "string" ? v.replace(/[\u0000-\u0008\u000b-\u001f]/g, " ").trim().slice(0, n) : "";
const list = (v, map) => [...new Set(str(v, 2000).split(/\s*;\s*/))].filter(k => Object.hasOwn(map, k));
const plain = s => { const t = str(s, 500).replace(/\s*\([^)]*to be confirmed[^)]*\)/gi, "").replace(/[;,]?\s*to be confirmed( on site)?$/i, "").trim(); return t.charAt(0).toUpperCase() + t.slice(1); };
const uniq = l => { const s = new Set(); return l.filter(x => { const k = str(x).toLowerCase(); return k && !s.has(k) && s.add(k); }); };
const TBC = "To be confirmed", OPEN = "____________________", nl = l => l.join("\n"), dots = s => s.split(/\s+\/\s+/).join("\n");
const table = (heading, columns, rows, x = {}) => ({ heading, items: x.items || [], columns, rows: rows.map(r => Object.fromEntries(columns.map((c, i) => [c, str(r[i], 3000)]))), ...(x.new_page ? { new_page: true } : {}) }), text = (heading, items) => ({ heading, items, columns: [], rows: [] });
const MAX_WORKS = 15;
// Site rules that belong to the works: by the permits of the form, the site conditions, or the name and steps of a work.
export const rulesOf = (lib, works, features) => { const permits = new Set(works.flatMap(w => w.permits)), text = works.map(w => [w.id.replace(/_/g, " "), w.m.title, ...(w.m.steps || []).map(s => typeof s === "object" ? s.step : s)].join(" ")).join(" | "); return Object.entries(lib.rules).filter(([, x]) => x.permits === "*" || x.permits.split(",").some(p => p && permits.has(Number(p))) || x.features.some(f => features.includes(f)) || (x.words && new RegExp(x.words, "i").test(text))).map(([k]) => k); };
// "lifting:0,6; excavation:0,7": the type of work and the permits of the form.
export const readWorks = v => { const seen = new Set(); return str(v, 3000).split(/\s*;\s*/).map(x => { const [id, p = ""] = x.split(":"); return { id, permits: p.split(",").filter(n => /^[0-8]$/.test(n)).map(Number) }; }).filter(x => /^[a-z0-9_]{3,40}$/.test(x.id) && !seen.has(x.id) && seen.add(x.id)); };
export const scenariosOf = (lib, site, features, masters = []) => {
  const on = new Set([...(lib.sites[site]?.scenarios || []), ...features.flatMap(f => lib.features[f].scenarios)]);
  for (const [id, s] of Object.entries(lib.scenarios)) if (!on.has(id) && s.words) { const re = new RegExp(s.words, "i"); if (masters.some(m => m.hazards.some(h => h.S >= 4 && re.test(h.source + " " + h.mechanism)))) on.add(id); }
  return Object.keys(lib.scenarios).filter(k => on.has(k));
};
const projectRows = (i, lib, features) => [["Project", str(i.project) || TBC], ["Site", str(i.location) || TBC], ["Client", str(i.plan_client) || TBC], ["Our role", PL_ROLE[i.plan_role] || TBC], ["Kind of site", lib.sites[i.plan_site].name], ["People on site at the peak", PL_PEOPLE.includes(i.plan_people) ? i.plan_people : TBC], ["Working time", PL_SHIFT[i.plan_shifts] || TBC], ["Start and finish", str(i.start_date, 10) || str(i.plan_end, 10) ? "Start " + (str(i.start_date, 10) || "to be confirmed") + ", finish " + (str(i.plan_end, 10) || "to be confirmed") : TBC], ["Conditions of the site", features.map(f => lib.features[f].name).join("\n") || "No special conditions chosen"]];
const contactRows = i => [["Emergency coordinator", str(i.plan_coordinator) || OPEN, str(i.plan_phone) || OPEN], ["Deputy coordinator", OPEN, OPEN], ["Ambulance", "Public service", OPEN], ["Fire and rescue service", "Public service", OPEN], ["Police", "Public service", OPEN], ["Nearest hospital with emergency care", str(i.plan_hospital) || OPEN, OPEN], ["First aider on shift", OPEN, OPEN], ["HSE officer", OPEN, OPEN], ["Client", str(i.plan_client) || OPEN, OPEN], ["Electricity, gas and water network owners", OPEN, OPEN], ["Environmental and labour authorities", OPEN, OPEN]];
const actionRows = (have, extra) => [...Object.entries(PL_HAVE).filter(([k]) => !have.includes(k)).map(([, x]) => x.slice(1)), ...extra].map(r => [...r, ""]);
const ACT = ["Action", "Responsible", "When", "Done (date)"];

export function hsePlan(lib, i, works, general) {
  const H = lib.hse, short = i.document_template_id === "HP-02", site = i.plan_site, features = list(i.plan_features, lib.features), have = list(i.plan_have, PL_HAVE), masters = works.map(w => w.m), subs = i.plan_subs === "yes", permits = new Set(works.flatMap(w => w.permits)), rules = rulesOf(lib, works, features);
  const flag = { "*": true, subcontractors: subs, permit: permits.size > 0, lift: permits.has(6), height: permits.has(3) || works.some(w => /scaffold/.test(w.id)), electric: permits.has(8) || permits.has(4), gas: permits.has(5) || permits.has(2), traffic: features.includes("traffic") || (lib.sites[site].scenarios.includes("vehicle") && site !== "office"),
    engineer: rules.includes("temporary") || rules.includes("demolition") || features.includes("highrise"), several: subs || features.includes("several"), confined: rules.includes("confined"), hot: rules.includes("hot"), environment: true, remote: features.includes("remote") || features.includes("camp"), security: features.includes("public") || features.includes("security_risk") || i.plan_people === "51-200" || i.plan_people === "More than 200" };
  const danger = w => pickHazards(w.m, short ? 2 : 3, [], general), sections = [], add = s => sections.push(s);
  if (!short) add(text("Purpose of this plan", ["This plan says how we keep people safe and healthy and protect the environment in this project. It covers our own people" + (subs ? ", subcontractors" : "") + " and visitors.", "It does not replace the risk assessment and method statement of each work. Those are written and approved before the work starts.", "The plan is changed when the work, the site, the people or the law changes. Each change gets a new revision."]));
  add(table("Project data", ["Item", "Details"], projectRows(i, lib, features)));
  add(short ? text("Our rules", H.policy) : table("Policy and objectives", ["Objective", "Target (proposed)", "How we measure"], H.objectives, { items: H.policy }));
  add(table("People and responsibilities", ["Role", "Name", "Duties"], H.roles.filter(r => flag[r[1]] && (r[0] !== "Permit issuer" || flag.permit)).map(r => [r[0], OPEN, dots(r[2])])));
  add(table("Works, main dangers and controls", ["Work", "Main dangers", "Main controls", "Permits and hold points"], works.map(w => { const d = danger(w); return [w.m.title, nl(d.map((h, n) => (n + 1) + ". " + h.hazard)), nl(d.map((h, n) => (n + 1) + ". " + h.what_we_do.slice(0, 2).join("; "))), nl(uniq([...w.permits.map(p => PL_PERMITS[p]), ...(w.m.profile?.hold_points || []).slice(0, 2).map(x => "Hold: " + plain(x))])) || "No permit chosen"]; }), { items: ["These are the highest risks of each work, not all of them. The full list is in the risk assessment of the work."] }));
  if (features.length) add(table("Conditions of this site", ["Condition", "Danger", "What we do"], features.map(f => [lib.features[f].name, lib.features[f].danger, nl(lib.features[f].act)])));
  add(table("Site rules for high-risk work", ["Work", "Rules", "Checks (follow the law of the country)", "Records"], rules.slice(0, short ? 7 : 30).map(k => { const x = lib.rules[k]; return [x.title, nl(short ? x.R.slice(0, 4) : x.R), nl(x.I), nl(x.D)]; })));
  if (!short) add(table("How we control the work", ["Tool", "Rule", "Record"], H.management.filter(r => r[0] !== "Permit to work" || flag.permit)));
  add(text("Site set-up", H.setup));
  if (!short) { add(text("Talking and listening to workers", H.consult)); add(text("Fire prevention", H.fireplan)); }
  add(text("First aid", short ? H.firstaid.slice(1, 3) : H.firstaid));
  const ppe = new Map(); for (const w of works) for (const p of uniq((w.m.ppe || []).map(plain))) { const k = p.toLowerCase(); if (!ppe.has(k)) ppe.set(k, [p, []]); ppe.get(k)[1].push(w.m.title); }
  add(table("Personal protective equipment", ["Equipment", "Needed for"], [...ppe.values()].sort((a, b) => b[1].length - a[1].length).slice(0, short ? 10 : 24).map(([p, l]) => [p, l.length === works.length && works.length > 1 ? "All works in this plan" : nl(l)]), { items: ["Protective equipment is the last measure, after technical and organisational ones. The company gives it free of charge, in the right size."] }));
  const skill = new Map(); for (const w of works) for (const c of uniq((w.m.competence || []).map(plain))) { const k = c.toLowerCase(); if (!skill.has(k)) skill.set(k, [c, []]); skill.get(k)[1].push(w.m.title); }
  add(table("Training and competence", ["Requirement", "For", "Record checked (date)"], [["Site introduction before the first work", "Every person", ""], ["First aid and fire warden training", "Named persons", ""], ...[...skill.values()].slice(0, short ? 8 : 30).map(([c, l]) => [c, nl(l), ""])]));
  if (!short) {
    const words = masters.flatMap(m => m.hazards.map(h => h.source + " " + h.mechanism)).join(" ") + " " + features.map(f => lib.features[f].name).join(" ") + (i.plan_shifts === "day" ? "" : " night shift");
    const health = H.health.filter(r => new RegExp(r[1], "i").test(words)); if (health.length) add(table("Health at work", ["Load", "What we do"], health.map(r => [r[0], dots(r[2])])));
    add(table("Environment", ["Subject", "What we do", "Check"], H.environment, { items: uniq(masters.flatMap(m => (m.environmental || []).map(plain))).slice(0, 8) }));
    const what = works.map(w => w.id + " " + w.m.title + " " + (w.m.steps || []).map(s => typeof s === "object" ? s.step : s).join(" ")).join(" "); add(table("Waste", ["Waste", "What we do", "Licensed company"], H.waste.filter(r => !r[2] || new RegExp(r[2], "i").test(what)).map(r => [r[0], r[1].charAt(0).toUpperCase() + r[1].slice(1), OPEN])));
  }
  add(table("Emergencies", ["Emergency", "First actions", "Must be ready"], scenariosOf(lib, site, features, masters).slice(0, short ? 8 : 20).map(k => { const s = lib.scenarios[k]; return [s.title, nl(s.F), nl(s.K.slice(0, 3))]; }), { items: ["Raise the alarm first. The site also needs an Emergency Response Plan with names, phone numbers and muster points."] }));
  add(table("Contacts", ["Who", "Name or place", "Phone"], contactRows(i)));
  if (!short) add(table("Accidents and near misses", ["When", "What", "Who"], H.incident));
  add(table("Inspections and meetings", ["Activity", "Who", "How often (proposed)", "Record"], (short ? H.monitoring_short : H.monitoring).filter(r => subs || !/subcontractors/.test(r[0]))));
  if (!short) add(table("Indicators", ["Indicator", "How it is calculated", "How often (proposed)", "Target"], H.kpi.map(r => [...r, OPEN])));
  if (subs) add(text("Subcontractors", H.subcontractors));
  if (!short) add(table("Records", ["Record", "Kept by"], H.records.filter(r => flag.permit || r[1] !== "Permit issuer")));
  add(text("Laws, standards and client rules", ["Laws and permits of the country and city: list them here after a check by a competent person (to be confirmed)", "HSE requirements of the client and the contract: " + (str(i.plan_client) ? "ask " + str(i.plan_client) + " for the current documents" : "to be confirmed"), "ISO 45001:2018 and ISO 14001:2026 were used as a guide for the structure. This is not a certificate."]));
  add(table("Actions before the start", ACT, actionRows(have, [...works.map(w => ["Risk assessment and method statement approved and briefed: " + w.m.title, "Site manager", "Before this work"]), ["Emergency Response Plan approved, contacts filled in, first drill planned", "Site manager", "Before the start"], ["Names written in section “People and responsibilities”", "Project manager", "Before the start"], ["Laws and client rules listed and checked", "HSE officer", "Before the start"]])));
  if (!short) { add(table("Check before the first day", ["Ready on site", "Checked by", "Date"], H.start.map(x => [x, "", ""]))); add(table("Check at the end of the project", ["Done", "Checked by", "Date"], H.close.map(x => [x, "", ""]))); }
  const n = sections.findIndex(s => s.heading.startsWith("Works,")) + 1; for (const s of sections) for (const r of s.rows) for (const c of s.columns) r[c] = r[c].replace("marked in section 5", "marked in section " + n);
  return { sections, missing: ["Names of the responsible persons", "Phone numbers and nearest hospital", "Laws, permits and client rules for this place", ...(str(i.start_date) && str(i.plan_end) ? [] : ["Start and finish dates"]), ...(have.length < Object.keys(PL_HAVE).length ? ["Arrangements that you did not tick: they stand in the list of actions before the start"] : [])], refs: ["ISO 45001:2018 Occupational health and safety management systems", "ISO 14001:2026 Environmental management systems", ...uniq(masters.flatMap(m => (m.references || []).filter(r => !/to be confirmed|^ISO (45001|14001)/i.test(r)))).slice(0, 12)] };
}
const RESCUE = ["height", "confined", "water", "gas_release", "h2s", "toxic_gas", "radiation", "collapse", "crane_cab", "tunnel", "diving", "abandon"];
// Equipment that is listed only when one of these emergencies is in the plan.
const ONLY = [[/^Rescue equipment/, RESCUE], [/^Spill kits/, ["spill", "chemical", "tank_fire"]], [/^Eyewash/, ["chemical", "toxic_gas"]], [/^Breathing apparatus|^Gas detectors|^Wind sock/, ["gas_release", "h2s", "toxic_gas", "confined", "well"]], [/^Generator/, ["power", "tunnel", "patients"]], [/^Lifebuoys/, ["water", "abandon"]], [/^Fire blankets/, ["fire", "burns"]]], needed = (name, ids) => { const o = ONLY.find(([re]) => re.test(name)); return !o || o[1].some(k => ids.includes(k)); };
export function emergencyPlan(lib, i) {
  const E = lib.erp, cards = i.document_template_id === "EP-02", features = list(i.plan_features, lib.features), have = list(i.plan_have, PL_HAVE), chosen = list(i.plan_scenarios, lib.scenarios), ids = Object.keys(lib.scenarios).filter(k => (chosen.length ? chosen : scenariosOf(lib, i.plan_site, features)).includes(k));
  const muster = str(i.plan_muster) || TBC, sections = [], add = s => sections.push(s), card = (k, x) => { const s = lib.scenarios[k]; return table(s.title, ["Who", "What to do"], [["The person who sees it", nl(s.F)], ["Supervisor and emergency team", nl(s.S)], ["Never", nl(s.N)], ["Must be ready", nl(s.K)], ["Afterwards", nl(s.A)]], x); };
  if (cards) { add(table("Phone numbers and muster point", ["Who", "Name or place", "Phone"], [...contactRows(i).slice(0, 8), ["Muster point", muster, ""]], { items: E.alarm.slice(0, 2) })); ids.forEach(k => add(card(k, { new_page: true }))); }
  else {
    add(text("Purpose of this plan", ["This plan tells every person on site what to do in an emergency: raise the alarm, protect people, call help, and only then protect equipment.", "It covers our own people, subcontractors and visitors on this site, in every shift.", "Rescue is done by trained people. Nobody has to risk their own life."]));
    add(table("Site data", ["Item", "Details"], [...projectRows(i, lib, features).filter(r => r[0] !== "Our role"), ["Muster point", muster], ["Second muster point (other direction)", TBC], ["Way for the ambulance and fire service", str(i.plan_access) || TBC], ["Nearest hospital with emergency care", str(i.plan_hospital) || TBC]]));
    add(table("Contacts", ["Who", "Name or place", "Phone"], contactRows(i), { items: ["Check each number by a call before the start and every three months (proposed). Hang this list at the gate, in the office and at the information board."] }));
    add(table("Levels of emergency", ["Level", "Meaning", "Who leads", "Who is informed"], E.levels));
    add(table("Emergency team", ["Role", "Duties", "Who", "Name"], E.team.filter(r => r[0] !== "Rescue team" || ids.some(k => RESCUE.includes(k))).map(r => [r[0], dots(r[1]), r[2], OPEN])));
    add(text("Alarm and emergency call", E.alarm)); add(table("What to say on the phone", ["Say", "Words"], E.script)); add(table("Ways to protect people", ["Action", "When", "How", "Signal"], E.protect)); add(text("Evacuation and counting people", E.evacuation)); add(text("People who need special attention", E.special));
    ids.forEach((k, n) => add(card(k, n ? {} : { items: ["The following sections are the actions for each emergency of this site."] })));
    if (ids.includes("h2s")) add(table("H2S levels", ["Reading", "Action"], E.h2slevels, { items: ["The limits of the country or the client can be lower; the lower value applies."] }));
    if (ids.includes("bomb")) add(table("Bomb threat: question list", ["Question", "Answer"], E.bombcall.map(r => [r[0], r[1] || OPEN])));
    add(table("Emergency equipment", ["Equipment", "Requirement", "Check (proposed)", "Place on this site"], E.equipment.filter(r => needed(r[0], ids)).map(r => [...r, OPEN])));
    add(table("Training", ["Training", "Who", "When"], E.training.filter(r => (r[0] !== "Rescue practice" || ids.some(k => RESCUE.includes(k))) && (!/breathing apparatus|^Gas awareness/.test(r[0]) || ids.some(k => ["gas_release", "h2s", "toxic_gas", "confined", "well"].includes(k))))));
    add(table("Drills", ["Emergency", "Kind of drill", "When (proposed)", "Date and result"], [["Evacuation of the whole site and counting people", "Practical", "Before the main work, then every 6 months; one drill in each shift", ""], ...ids.filter(k => RESCUE.includes(k)).map(k => [lib.scenarios[k].title, "Practical, with the rescue team", "Before the first work with this danger", ""]), ...ids.filter(k => !RESCUE.includes(k)).map(k => [lib.scenarios[k].title, k === "medical" ? "Practical, first aiders" : "Talk at the table", "Once a year", ""])]));
    add(text("After an emergency", E.after)); add(text("Families, press and photos", E.media)); add(table("Emergency log", ["Time", "What happened or was decided", "Who"], Array.from({ length: 8 }, () => ["", "", ""]))); add(text("When this plan is reviewed", E.review));
    const mine = ["first_aid", "alarm", "fire"]; add(table("Actions before the start", ACT, actionRows([...have, ...Object.keys(PL_HAVE).filter(k => !mine.includes(k))], [["Fill in names and phone numbers; test each number by a call", "Site manager", "Before the start"], ["Agree the plan with the fire service, the ambulance and the client where they ask for it", "Project manager", "Before the start"], ["Hang the site plan with exits, muster points and equipment", "HSE officer", "Before the start"], ...(ids.some(k => RESCUE.includes(k)) ? [["Rescue team, rescue equipment and rescue plan ready and practised", "Site manager", "Before the high-risk work"]] : [])])));
  }
  return { sections, missing: ["Names and phone numbers in the contact list", ...(str(i.plan_muster) ? [] : ["Muster point"]), ...(str(i.plan_hospital) ? [] : ["Nearest hospital with emergency care"]), ...(cards ? [] : ["Place of the emergency equipment"]), "Legal requirements for emergency plans and drills in this country"], refs: ["ISO 45001:2018, clause 8.2 Emergency preparedness and response", "Safety data sheets and equipment manuals of this site"] };
}
export async function buildPlan({ env, type, intake }) {
  const lib = await getPlans(env), bad = question => ({ code: 200, fail: { status: "needs_clarification", missing_fields: [], message: "One more choice is needed.", questions: [{ field: "", question }] } });
  // Texts that were encrypted before the site rules were added cannot make these documents.
  if (!lib?.rules) return { code: 503, fail: { status: "error", error: "This document cannot be created now. Please try again later." } };
  if (str(intake.project).length < 2) return bad("Write the name of the project or site.");
  if (!Object.hasOwn(lib.sites, str(intake.plan_site))) return bad("Choose the kind of site.");
  let made;
  if (type === "hse_plan") {
    const asked = readWorks(intake.plan_works); if (!asked.length) return bad("Add at least one work that will be done on the site.");
    if (asked.length > MAX_WORKS) return bad("One plan takes up to " + MAX_WORKS + " works. Leave the works with the highest risk.");
    const works = []; for (const w of asked) { const m = await getMaster(env, w.id); if (m) works.push({ ...w, m }); }
    if (works.length < asked.length) return bad("One of the works was not found. Remove it and add it again from the list.");
    made = hsePlan(lib, intake, works, await generalControls(env));
  } else made = emergencyPlan(lib, intake);
  const name = str(intake.project, 160), title = (type === "hse_plan" ? "HSE Plan - " : intake.document_template_id === "EP-02" ? "Emergency Cards - " : "Emergency Response Plan - ") + name;
  return { doc: { title, plan_kind: type, plan_sections: made.sections, missing_information: made.missing, references_and_basis: made.refs } };
}
