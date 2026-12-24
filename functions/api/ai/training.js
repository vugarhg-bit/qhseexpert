// Training and competence matrix (ISO 45001 7.2), assembled without a model call.
// Which courses a role needs follows from the role's name and the ticked activities; refresher periods are typical
// values the client has to confirm. No person, certificate or date is invented.
const str = (v, n = 1500) => String(v ?? "").trim().slice(0, n);
export const MAX_ROLES = 8;
export const MAX_PEOPLE = 200;
const LEAD = /supervis|manager|foreman|engineer|leader|officer|coordinator|прораб|мастер|руководител|инженер|rehber|mudir|usta/i;

// id: [course, activity (null = everyone), words in the role name that require it, typical refresher, evidence]
const COURSES = [
  ["Site induction and company rules", null, null, "On joining and after a long absence", "Signed induction record"],
  ["Hazard awareness, risk assessment briefing and toolbox talks", null, null, "Before new work and when it changes", "Attendance record"],
  ["Fire, emergency and evacuation", null, null, "Every year", "Attendance and drill records"],
  ["Personal protective equipment", null, null, "On issue and when equipment changes", "PPE issue record"],
  ["Manual handling", null, null, "Every 3 years", "Course record"],
  ["Supervising work safely and stopping unsafe work", null, LEAD, "Every 3 years", "Course certificate"],
  ["Risk assessment and method statement preparation", null, LEAD, "Every 3 years", "Course certificate"],
  ["Incident reporting and investigation", null, LEAD, "Every 3 years", "Course certificate"],
  ["First aid at work", null, /first.?aid|medic|nurse|медик|фельдшер/i, "Every 3 years", "First-aid certificate"],
  ["Work at height and rescue", "height", /scaffold|rigger|roofer|erector|steel|монтажник|высот/i, "Every 2 to 3 years", "Certificate and practical assessment"],
  ["Scaffold erection and inspection", null, /scaffold|леса|лесомонтаж/i, "As the scheme requires", "Scaffolder or inspector card"],
  ["Lifting operations, slinging and signalling", "lifting", /rigger|crane|sling|banks|lifting|такелаж|стропаль|крановщ/i, "Every 3 years", "Operator or slinger certificate"],
  ["Excavation and buried services", "excavation", /excavat|digger|ground|экскаватор|землекоп/i, "Every 3 years", "Course record"],
  ["Confined space entry, attendant and rescue", "confined", /confined|tank|vessel/i, "Every 3 years", "Certificate and drill record"],
  ["Hot work and fire watch", "hot", /weld|cutter|grinder|fire.?watch|сварщ|qaynaq/i, "Every year", "Welder qualification and fire watch record"],
  ["Respiratory protection against fume and dust", null, /weld|paint|blast|grind|сварщ|маляр|qaynaq/i, "Every year", "Face-fit and course record"],
  ["Compressed gas cylinders", null, /weld|gas.?cut|burner|сварщ|qaynaq/i, "Every 3 years", "Course record"],
  ["Abrasive wheels and hand power tools", null, /weld|grind|fitter|fabricat|слесар|сварщ|qaynaq/i, "Every 3 years", "Course record"],
  ["Electrical safety, isolation and lock-out", "electrical", /electric|instrument|электр|elektrik/i, "Every year", "Authorisation and qualification"],
  ["Hazardous substances and safety data sheets", "chemicals", /chemic|paint|lab|blaster|маляр|химик/i, "Every 3 years", "Course record"],
  ["Driving and mobile plant operation", "vehicles", /driver|operator|forklift|водител|машинист|surucu/i, "Every 3 years", "Licence and operator assessment"],
  ["Waste, spill and environmental awareness", "environment", /environment|waste|эколог/i, "Every 3 years", "Course record"]
];

export function buildTrainingMatrix({ intake = {} }) {
  const all = str(intake.tm_roles, 2000).split(/\n+|\s*;\s*/).map(x => x.replace(/^\s*\d+[.)]\s*/, "").trim().slice(0, 40)).filter(x => x.length > 1);
  // People come as "Name - Position" lines, typed or read from the client's staff list.
  const people = str(intake.tm_people, 16000).split(/\n+/).map(l => l.split(/\s+[-–—]\s+|\s*\|\s*|\t/).map(x => x.trim()).filter(Boolean)).filter(p => p.length >= 2).slice(0, MAX_PEOPLE).map(p => ({ name: p[0].slice(0, 60), role: p.slice(1).join(", ").slice(0, 60) }));
  const count = new Map();
  for (const r of [...all, ...people.map(p => p.role)]) { const k = r.toLowerCase(), e = count.get(k) || { role: r, n: 0, typed: all.includes(r) }; e.n++; count.set(k, e); }
  // Columns: the roles the client wrote first, then the most common roles of the staff list.
  const every = [...count.values()].sort((a, b) => b.typed - a.typed || b.n - a.n).map(e => e.role);
  const roles = every.slice(0, MAX_ROLES);
  if (!every.length) return { code: 200, fail: { status: "needs_clarification", missing_fields: ["tm_roles"], questions: [{ field: "tm_roles", question: "Please write at least one job role, one per line." }], message: "Please write the job roles." } };
  const picked = new Set(str(intake.tm_activities, 400).split(/\s*[;,]\s*/).filter(Boolean));
  const company = str(intake.tm_company, 200), owner = str(intake.tm_owner, 120);
  const cell = (c, role) => c[2] ? (c[2].test(role) ? "Required" : c[1] && picked.has(c[1]) ? "If doing this work" : "-") : c[1] ? (picked.has(c[1]) ? "If doing this work" : "-") : "Required";
  const used = COURSES.filter(c => (!c[1] && !c[2]) || (c[1] && picked.has(c[1])) || every.some(r => c[2]?.test(r)));
  const matrix = used.map((c, i) => ({ no: i + 1, training: c[0], ...Object.fromEntries(roles.map(r => [r, cell(c, r)])) }));
  const rules = used.map((c, i) => ({ no: i + 1, training: c[0], typical_refresher_to_confirm: c[3], evidence: c[4] }));
  const needs = role => used.filter(c => cell(c, role) === "Required").map(c => c[0]).join("; ");
  const records = people.length
    ? people.map(p => ({ name: p.name, role: p.role, required_training: needs(p.role), date_completed: "", valid_until: "", certificate_number: "" }))
    : roles.map(role => ({ name: "", role, required_training: needs(role), date_completed: "", valid_until: "", certificate_number: "" }));
  const missing = [];
  if (!company) missing.push("Company or project the matrix covers");
  if (!owner) missing.push("Person responsible for training records");
  if (!picked.size) missing.push("High-risk activities: only general and role-based training is listed");
  if (every.length > roles.length) missing.push("The table shows " + MAX_ROLES + " roles; the required training of every person is listed in the records");
  if (!people.length) missing.push("Names of the people: upload a staff list or type them");
  const doc = {
    title: "Training and Competence Matrix" + (company ? " - " + company : ""),
    register_number: str(intake.document_no, 80) || "To be allocated",
    scope: "Company or project: " + (company || "to be confirmed") + ". Responsible: " + (owner || "to be named") + ".",
    training_matrix: matrix,
    refresher_and_evidence: rules,
    training_records: records,
    how_to_use: ["Check the Required cells against your legal and client requirements", "Record each person's training with the date and expiry, and keep a copy of the certificate", "Nobody does a task marked Required until the training is completed and competence is checked on the job", "Review monthly for expiring certificates and whenever roles or work change"],
    missing_information: missing
  };
  const facts = Object.fromEntries(Object.entries(intake).filter(([k, v]) => /^(tm_|document_no$)/.test(k) && typeof v === "string").map(([k, v]) => [k, str(v, k === "tm_people" ? 16000 : 2000)]));
  return { doc, facts, model: "QHSE Expert library (rule-based)" };
}
