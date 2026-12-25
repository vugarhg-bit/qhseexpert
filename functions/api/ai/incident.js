// Incident investigation report (ISO 45001 10.2), assembled from the client's answers without a model call.
import { eventFor } from "./events.js";
// Nothing about the event is invented: what the client did not say is listed as still to be confirmed.
const str = (v, n = 1500) => String(v ?? "").trim().slice(0, n);
const lines = v => str(v, 3000).split(/\n+|\s*;\s*/).map(x => x.replace(/^\s*\d+[.)]\s*/, "").trim()).filter(Boolean);
const OPEN = "To be confirmed by the investigation";

const TYPES = {
  injury: ["Injury or ill health", ["Medical or first-aid record", "Statement of the injured person, when fit to give it", "Photos of the place and of the protective equipment worn"]],
  near_miss: ["Near miss", ["Photos of the place as found", "Statements of the people who saw it", "What stopped the event from causing harm"]],
  property: ["Damage to plant or property", ["Photos of the damage", "Inspection, maintenance and certificate records of the item", "Cost and downtime estimate"]],
  environment: ["Environmental release or spill", ["Substance and estimated quantity released", "Safety data sheet", "Extent of the affected ground, water or drains"]],
  vehicle: ["Vehicle or mobile plant event", ["Driver licence, competence and hours worked", "Vehicle inspection and maintenance records", "Sketch of the route and positions"]],
  fire: ["Fire or explosion", ["Ignition source and fuel as far as known", "Hot work permit and gas test records", "Condition of detection and extinguishing equipment"]]
};
const SEVERITY = { none: "No harm or damage", minor: "Minor: first aid or small damage", moderate: "Moderate: medical treatment, restricted work or repairable damage", major: "Major: lost time, serious injury or major damage", fatal: "Fatality or permanent disability possible or actual" };
const RANK = Object.keys(SEVERITY);
// key: [what was seen (immediate cause), system cause to examine, corrective action, level of control]
const CAUSES = {
  planning: ["Work started without an adequate risk assessment or permit for the actual conditions", "Planning and permit-to-work process", "Review the risk assessment and permit for this work, brief the crew, and do not restart until both match the site", "Administrative"],
  procedure: ["Procedure or method not available, not suitable or not followed", "Procedures and how they reach the people doing the work", "Revise the procedure with the people who do the work and check on site that it can be followed", "Administrative"],
  training: ["People not trained or not assessed for the task", "Competence and induction management", "Assess the competence required for the task and train and verify everyone who does it", "Administrative"],
  supervision: ["Supervision not present or did not correct the unsafe condition", "Supervision arrangements and workload", "Define who supervises this work, when they attend and what they must check and stop", "Administrative"],
  communication: ["Information not passed on or misunderstood (handover, language, radio, signals)", "Communication and shift handover", "Set one clear way to give instructions and handovers, confirmed back by the receiver", "Administrative"],
  equipment: ["Tools or equipment defective, unsuitable or not inspected", "Inspection, maintenance and procurement", "Remove the item from use, inspect similar items and set a recorded inspection interval", "Engineering"],
  guard: ["Guard, barrier or protective device missing or defeated", "Design and control of safety devices", "Restore the guard or barrier and add a pre-start check that the work cannot begin without it", "Engineering"],
  isolation: ["Energy or product not isolated or isolation not proven", "Isolation and lock-out management", "Apply lock-out with proof of zero energy for each isolation point and audit it", "Engineering"],
  layout: ["Poor access, layout, lighting, weather or housekeeping", "Work area design and site housekeeping", "Correct the access, lighting or surface and add it to the area inspection", "Engineering"],
  ppe: ["Protective equipment not provided, unsuitable or not used", "Selection, supply and enforcement of protective equipment", "Provide suitable protective equipment and check its use; also examine why the hazard reached the person", "PPE"],
  fatigue: ["Fatigue, stress or time pressure", "Working hours, staffing and schedule pressure", "Review shift length, breaks and programme so that the work can be done without haste", "Administrative"]
};
// Words of harm to a person, and words that say there was none (EN, RU, AZ).
const UNHARMED = /(nobody|no[ -]?one|none) (was |were )?(hurt|injured|harmed)|no (injur\w*|harm to)|without injur\w*|никто не (пострадал|травмирован|ранен)|без (травм|пострадавших)|(травм|пострадавших) (нет|не было)|xəsarət (alan olmayıb|alan yoxdur|yoxdur)|zərər çəkən (olmayıb|yoxdur)|heç kim (zədələnməyib|xəsarət almayıb)/gu;
const HARMED = /\binjur|\bfractur|\bbroke (his|her|their|a|the)? ?(arm|leg|hand|finger|wrist|ankle|rib|back|foot|toe|nose)|\bbroken (arm|leg|hand|finger|wrist|ankle|rib|foot|bone)|unconscious|\bfaint|hospital|ambulance|first aid|\bburn(t|ed)\b|amputat|\bdied\b|fatal(ly)? injur|felt (ill|unwell|sick|dizzy)|\bbleed|травм|перелом|сломал\p{L}* (себе )?(руку|ногу|палец|ребро)|сознани|госпитал|больниц|скорую|скорая|получил\p{L}* ожог|порезал|ранен|кровотеч|погиб|стало плохо|почувствовал\p{L}* себя плохо|отравил|xəsarət|yaralan|sındı|sınıb|huşunu|xəstəxana|təcili yardım|yanıq|zəhərlən|halı pisləş|özünü pis|həlak/u;
const pick = (v, map) => str(v, 600).split(/\s*[;,]\s*/).filter(k => Object.hasOwn(map, k));

export function buildIncident({ intake = {} }) {
  const what = str(intake.ir_what, 4000);
  if (what.length < 15) return { code: 200, fail: { status: "needs_clarification", missing_fields: ["ir_what"], questions: [{ field: "ir_what", question: "Please describe what happened in a few sentences." }], message: "Please describe what happened." } };
  const told = (what + " . " + str(intake.ir_injury, 600)).replace(/İ/g, "i").toLowerCase().replace(/ё/g, "е");
  const rest = told.replace(UNHARMED, " "), actual0 = str(intake.ir_actual);
  const unharmed = actual0 === "none" || (rest !== told && !HARMED.test(rest)), harmed = !unharmed && HARMED.test(rest);
  const chosen = Object.hasOwn(TYPES, intake.ir_type) ? intake.ir_type : "";
  // A near miss has no injury by definition.
  const kind = harmed && (!chosen || chosen === "near_miss") ? "injury" : chosen || "near_miss", [kindName, evidence] = TYPES[kind];
  const actual = Object.hasOwn(SEVERITY, intake.ir_actual) ? intake.ir_actual : "", potential = Object.hasOwn(SEVERITY, intake.ir_potential) ? intake.ir_potential : "";
  const worst = Math.max(RANK.indexOf(actual), RANK.indexOf(potential));
  const level = worst >= 3 ? "High: team led by a manager independent of the work, with safety and worker representation" : worst === 2 ? "Medium: supervisor with a safety representative" : worst >= 0 ? "Basic: supervisor, reviewed by the safety representative" : OPEN;
  const where = str(intake.location, 300), when = str(intake.ir_when, 200), people = str(intake.ir_people, 600), injury = str(intake.ir_injury, 600);
  const done = lines(intake.ir_actions), causes = pick(intake.ir_causes, CAUSES);
  const missing = [];
  if (harmed && kind !== chosen) missing.push("The description mentions harm to a person, so the event is recorded as \"Injury or ill health\". If nobody was hurt, say so and generate the report again");
  else if (!chosen) missing.push("Type of event: confirm it, none was chosen");
  if (!when) missing.push("Date and time of the event");
  if (!where) missing.push("Exact place of the event");
  if (!people) missing.push("People involved and witnesses");
  if (!actual || !potential) missing.push("Actual and potential severity");
  if (!done.length) missing.push("Immediate actions taken to make the area safe");
  if (kind === "injury" && !injury) missing.push("Nature of the injury and treatment given");
  if (!causes.length) missing.push("Causes: choose them after the facts are collected");
  if (RANK.indexOf(actual) >= 3 || RANK.indexOf(potential) >= 4) missing.push("Whether the event must be reported to the authority or the client, and by when");
  // The kind of event suggests what to verify and what usually answers it; the client's own causes come first.
  const event = eventFor(what);
  const planned = [...causes.map(k => [CAUSES[k][2], CAUSES[k][3]]), ...(event?.actions || [])];
  if (planned.length < 3) planned.push(...["planning", "supervision", "communication"].filter(k => !causes.includes(k)).slice(0, 3 - planned.length).map(k => [CAUSES[k][2], CAUSES[k][3]]));
  const verify = [...causes.map(k => CAUSES[k][0]), ...(event?.causes || []).map(c => "To be verified: " + c)];
  if (verify.length < 2) verify.push(...["planning", "supervision"].filter(k => !causes.includes(k)).map(k => "To be verified: " + CAUSES[k][0]));
  const areas = [...causes.map(k => CAUSES[k][1]), ...["planning", "supervision", "training"].filter(k => !causes.includes(k)).map(k => CAUSES[k][1])].slice(0, Math.max(3, causes.length));
  const actions = planned.map(([action, level], i) => ({ no: i + 1, action, control_level: level, owner: "To be named", due_date: "To be set", how_effectiveness_is_checked: "Site check 30 days after closing: the condition has not returned", status: "Open" }));
  const doc = {
    title: "Incident Investigation Report - " + kindName + (where ? " - " + where : ""),
    report_number: str(intake.document_no, 80) || "To be allocated",
    project: str(intake.project, 200) || OPEN,
    classification: [{ type_of_event: kindName, actual_severity: SEVERITY[actual] || OPEN, potential_severity: SEVERITY[potential] || OPEN, investigation_level: level }],
    facts: [{ date_and_time: when || OPEN, place: where || OPEN, people_involved: people || OPEN, injury_or_damage: injury || (unharmed && kind === "near_miss" ? "None reported" : OPEN) }],
    what_happened: what,
    immediate_actions: done.length ? done : ["To be confirmed: the work was stopped and the area made safe and barriered", "To be confirmed: people were checked and first aid given where needed", "To be confirmed: the scene and evidence were preserved and the event was reported"],
    timeline: [{ time: when || "", event: "Work before the event: task, permit, people and conditions" }, { time: "", event: "The event" }, { time: "", event: "Response, first aid and making the area safe" }, { time: "", event: "Reporting and preservation of evidence" }],
    evidence_to_collect: [...evidence, "Permit, risk assessment and method statement in force at the time", "Training and competence records of the people involved"],
    immediate_causes: verify,
    why_analysis: [1, 2, 3, 4, 5].map(n => ({ why: "Why " + n, answer: n === 1 ? "" : "" })),
    root_causes: areas.map(area_to_examine => ({ area_to_examine, finding: OPEN })),
    corrective_actions: actions,
    risk_assessment_update: ["Review the risk assessment for this and similar work and record what was changed", "Brief the findings to everyone who does this work"],
    close_out: "The report is closed when every action is complete, its effectiveness is checked and the findings are shared (ISO 45001 clause 10.2).",
    missing_information: missing
  };
  const facts = Object.fromEntries(Object.entries(intake).filter(([k, v]) => /^(ir_|project$|location$|document_no$)/.test(k) && typeof v === "string").map(([k, v]) => [k, str(v, 4000)]));
  return { doc, facts, model: "QHSE Expert AI (rule-based)" };
}
