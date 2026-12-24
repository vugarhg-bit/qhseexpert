// Register of legal and other requirements (ISO 45001 6.1.3, evaluated under 9.1.2), assembled without a model call.
// Only well established laws are named, for the United Kingdom, the United States and the EU. For any other country the
// reference is left for the client to fill in: a law is never guessed.
const str = (v, n = 1500) => String(v ?? "").trim().slice(0, n);
const FILL = "To be identified for this country";
const COUNTRY = { uk: "United Kingdom (Great Britain)", us: "United States (federal OSHA)", eu: "European Union", other: "" };

// id: [activity (null = applies to every employer), topic, what has to be done, evidence, UK, US, EU]
const ROWS = [
  [null, "General duties of the employer", "Provide safe plant, systems of work, information, training and supervision", "Signed HSE policy, organisation chart, training records", "Health and Safety at Work etc. Act 1974", "OSH Act 1970, section 5(a)(1)", "Directive 89/391/EEC"],
  [null, "Risk assessment and prevention", "Assess risks, apply controls, record them and review after change or incident", "Risk assessments with review dates", "Management of Health and Safety at Work Regulations 1999", "29 CFR 1910.132(d) (hazard assessment for PPE) and the standard for each hazard", "Directive 89/391/EEC, Articles 6 and 9"],
  [null, "Accident reporting and records", "Record events and report the notifiable ones to the authority within the legal time limit", "Accident book, reports sent, investigation reports", "RIDDOR 2013", "29 CFR 1904", "Directive 89/391/EEC, Article 9"],
  [null, "Emergencies, fire and evacuation", "Plan for fire and emergencies, provide equipment, train and drill", "Emergency plan, drill records, extinguisher inspections", "Regulatory Reform (Fire Safety) Order 2005 (England and Wales)", "29 CFR 1910.38 and 1910.157; 1926 Subpart F", "Directive 89/391/EEC, Article 8"],
  [null, "First aid", "Provide first-aid equipment and trained persons suited to the risks", "First-aider certificates, kit checks", "Health and Safety (First-Aid) Regulations 1981", "29 CFR 1910.151; 1926.50", "Directive 89/654/EEC"],
  [null, "Personal protective equipment", "Select, provide, maintain and enforce suitable protective equipment", "PPE issue records, inspection tags", "Personal Protective Equipment at Work Regulations 1992", "29 CFR 1910 Subpart I; 1926 Subpart E", "Directive 89/656/EEC"],
  [null, "Work equipment", "Keep tools and machines suitable, guarded, maintained and used by competent people", "Inspection and maintenance records", "Provision and Use of Work Equipment Regulations 1998", "29 CFR 1910 Subpart O; 1926 Subpart I", "Directive 2009/104/EC"],
  ["construction", "Construction site management", "Appoint duty holders, plan and coordinate the work, provide welfare", "Construction phase plan, appointments, welfare checks", "Construction (Design and Management) Regulations 2015", "29 CFR 1926", "Directive 92/57/EEC"],
  ["height", "Work at height", "Avoid where possible, prevent falls, inspect access equipment, plan rescue", "Scaffold inspection tags, harness inspection, rescue plan", "Work at Height Regulations 2005", "29 CFR 1926 Subparts L, M and X; 1910 Subpart D", "Directive 2009/104/EC, Annex II, section 4"],
  ["lifting", "Lifting operations", "Plan each lift, use certified equipment and competent people", "Lift plans, thorough examination certificates, operator licences", "Lifting Operations and Lifting Equipment Regulations 1998", "29 CFR 1926 Subpart CC; 1910.179 and 1910.184", "Directive 2009/104/EC, Annex II, section 3"],
  ["excavation", "Excavation and buried services", "Locate services, support or batter the sides, keep people and plant away from the edge", "Permit to dig, service scans, daily inspection record", "Construction (Design and Management) Regulations 2015, regulation 22", "29 CFR 1926 Subpart P", "Directive 92/57/EEC, Annex IV"],
  ["confined", "Confined spaces", "Avoid entry where possible; permit, gas testing, attendant and rescue arrangements", "Entry permits, gas test records, rescue plan", "Confined Spaces Regulations 1997", "29 CFR 1910.146; 1926 Subpart AA", "Directive 89/391/EEC and 92/57/EEC, Annex IV"],
  ["hot", "Hot work and flammable atmospheres", "Control ignition sources, permit, gas test and fire watch", "Hot work permits, gas test records", "Dangerous Substances and Explosive Atmospheres Regulations 2002", "29 CFR 1910 Subpart Q; 1926 Subpart J", "Directive 1999/92/EC"],
  ["electrical", "Electrical safety and isolation", "Competent persons, isolation and proof of dead, inspected equipment", "Isolation certificates, test records, authorisations", "Electricity at Work Regulations 1989", "29 CFR 1910.147 and 1910 Subpart S; 1926 Subpart K", "Directive 2009/104/EC"],
  ["chemicals", "Hazardous substances", "Keep safety data sheets, assess exposure, control it and monitor health", "Substance register, safety data sheets, exposure assessments", "Control of Substances Hazardous to Health Regulations 2002", "29 CFR 1910.1200, 1910.134 and 1910 Subpart Z", "Directive 98/24/EC and Regulation (EC) 1907/2006 (REACH)"],
  ["asbestos", "Asbestos", "Identify before work, do not disturb without the required licence, training and controls", "Asbestos survey and register, training records", "Control of Asbestos Regulations 2012", "29 CFR 1910.1001; 1926.1101", "Directive 2009/148/EC"],
  ["noise", "Noise", "Assess exposure, reduce at source, provide hearing protection and health checks", "Noise assessment, audiometry records", "Control of Noise at Work Regulations 2005", "29 CFR 1910.95; 1926.52", "Directive 2003/10/EC"],
  ["vehicles", "Vehicles and mobile plant", "Separate people and vehicles, competent drivers, daily checks", "Traffic plan, licences, pre-use checklists", "Workplace (Health, Safety and Welfare) Regulations 1992, regulation 17", "29 CFR 1910.178; 1926 Subpart O", "Directive 2009/104/EC"],
  ["manual", "Manual handling", "Avoid or mechanise hazardous handling and assess what remains", "Handling assessments, lifting aids, training", "Manual Handling Operations Regulations 1992", "OSH Act 1970, section 5(a)(1) (general duty)", "Directive 90/269/EEC"],
  ["environment", "Waste, spills and discharges", "Classify, store and transfer waste lawfully; prevent pollution of soil and water", "Waste transfer notes, permits, spill records", "Environmental Protection Act 1990", "40 CFR (EPA), including parts 112 and 262", "Directive 2008/98/EC"]
];
const ACTIVITIES = new Set(ROWS.map(r => r[0]).filter(Boolean));

export function buildLegalRegister({ intake = {} }) {
  const code = Object.hasOwn(COUNTRY, intake.lr_country) ? intake.lr_country : "other";
  const name = code === "other" ? str(intake.lr_country_name, 120) : COUNTRY[code];
  if (!name) return { code: 200, fail: { status: "needs_clarification", missing_fields: ["lr_country_name"], questions: [{ field: "lr_country_name", question: "Which country is the work in?" }], message: "Please write the country." } };
  const picked = new Set(str(intake.lr_activities, 600).split(/\s*[;,]\s*/).filter(k => ACTIVITIES.has(k)));
  const col = { uk: 4, us: 5, eu: 6 }[code];
  const company = str(intake.lr_company, 200), owner = str(intake.lr_owner, 120);
  const register = ROWS.filter(r => r[0] === null || picked.has(r[0])).map((r, i) => ({
    no: i + 1, topic: r[1], legal_reference: col ? r[col] : FILL, what_we_must_do: r[2], evidence_of_compliance: r[3],
    owner: owner || "To be named", compliance: "Not yet evaluated", action_or_gap: "", next_review: ""
  }));
  const other = [
    ["ISO 45001:2018, clauses 6.1.3 and 9.1.2", "Identify these requirements, keep them current and evaluate compliance"],
    ...(picked.has("environment") ? [["ISO 14001, clauses 6.1.3 and 9.1.2", "The same for environmental compliance obligations"]] : []),
    ["Client and contract requirements", "To be listed from the contract: " + (str(intake.lr_client, 600) || "not supplied")],
    ["Permits, licences and authority conditions", "To be listed with their expiry dates"]
  ].map(([source, requirement]) => ({ source, requirement, owner: owner || "To be named", compliance: "Not yet evaluated" }));
  const missing = [];
  if (!company) missing.push("Company or project the register covers");
  if (!owner) missing.push("Person responsible for the register");
  if (!col) missing.push("Legal reference for every row: the national law of " + name);
  if (!picked.size) missing.push("Activities of the company: only the general requirements are listed");
  if (!str(intake.lr_client)) missing.push("Client, contract and permit requirements");
  const doc = {
    title: "Register of Legal and Other Requirements - " + (company ? company + " - " : "") + name,
    register_number: str(intake.document_no, 80) || "To be allocated",
    scope: "Company or project: " + (company || "to be confirmed") + ". Country: " + name + ". Health, safety" + (picked.has("environment") ? " and environment." : "."),
    legal_register: register,
    other_requirements: other,
    how_to_use: ["Check every reference against the current official text: laws are amended and local or industry rules may also apply", "Record the evidence and mark each row Compliant, Partly or Not compliant", "Raise a corrective action with an owner and a date for every gap", "Review at least every 12 months, and when the law, the activities or the sites change"],
    missing_information: missing
  };
  const facts = Object.fromEntries(Object.entries(intake).filter(([k, v]) => /^(lr_|document_no$)/.test(k) && typeof v === "string").map(([k, v]) => [k, str(v, 1500)]));
  return { doc, facts, model: "QHSE Expert library (rule-based)" };
}
