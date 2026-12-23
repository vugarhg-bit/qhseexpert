// Expert Risk Assessment library: encrypted at rest in the repo, decrypted in memory with the AI_LIBRARY_KEY Worker secret.
import { LIBRARY_ENC } from "./library-data.js";
import { activitiesFor } from "./method-actions.js";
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
  "Vehicle loading / driving on site": "vehicles",
  "Scaffold erection / dismantling": "scaffolding",
  "Cold cutting / grinding / power tools": "grinding_cutting",
  "Tank cleaning / sludge removal": "tank_cleaning",
  "Valve / instrument maintenance": "valve_maintenance",
  "Rotating equipment (pumps, compressors, motors)": "rotating_equipment",
  "Concrete / civil works": "civil_concrete",
  "Workshop fabrication (welding, machining)": "workshop_fabrication",
  "Pipe installation / fit-up / welding": "pipe_installation",
  "Radiography / NDT": "radiography",
  "Demolition / dismantling": "demolition",
  "Crane transfer to/from supply vessel": "vessel_crane_transfer",
  "Drilling / core drilling": "drilling_boring",
  "Roof work / sheeting": "roofing",
  "Night shift work": "night_work"  ,
  "Forklift operation": "forklift_operation",
  "Refractory replacement (kiln / preheater / furnace)": "refractory_maintenance",
  "Street lighting / pole installation": "street_lighting_installation",
  "Electrical panel assembly and testing": "panel_assembly_testing",
  "MEWP / scissor lift operation": "mewp_operation",
  "Asbestos removal (licensed work)": "asbestos_removal",
  "Structural steel erection": "steel_erection",
  "Piling works": "piling_works",
  "Road works / traffic management": "road_works_traffic",
  "Working over or near water": "working_over_water",
  "High-pressure water jetting": "hydro_jetting",
  "Insulation and cladding works": "insulation_cladding",
  "High-voltage cable laying / jointing": "hv_cable_work",
  "Battery room / UPS maintenance": "battery_room_maintenance",
  "Solar PV installation": "solar_pv_installation",
  "Substation switching / HV maintenance": "substation_switching",
  "Sampling of hydrocarbons / products": "sampling_hydrocarbons",
  "Gas cylinder handling and storage": "gas_cylinder_handling",
  "Fire and gas system testing": "fire_system_testing",
  "HVAC / refrigeration maintenance": "hvac_maintenance",
  "Lift / elevator maintenance": "lift_elevator_maintenance",
  "Hazardous waste handling": "hazardous_waste_handling",
  "Facility cleaning / housekeeping": "facility_cleaning",
  "Office / display screen workstation": "office_workstation",
  "Boiler / steam system maintenance": "boiler_maintenance",
  "Manual rigging / chain blocks / jacking": "manual_rigging_hoisting",
  "Mobile plant (excavator, loader, dozer)": "mobile_plant_operation",
  "Pipeline pigging": "pipeline_pigging",
  "Flange bolting / torquing / tensioning": "bolt_tensioning",
  "Outdoor work in extreme heat": "hot_weather_work",
  "Heavy vehicle tyre changing": "tyre_fitting_heavy",
  "Refuelling / fuel handling": "refuelling_fuel_handling",
  "Ex equipment inspection (hazardous areas)": "ex_equipment_inspection",
  "Lone / remote working": "lone_working",
  "Tower crane erection / operation": "tower_crane_operation",
  "Formwork and rebar works": "formwork_rebar",
  "Masonry / blockwork": "masonry_blockwork",
  "Waterproofing / bituminous membranes": "waterproofing_works",
  "Glazing / curtain wall installation": "glazing_installation",
  "Storage tank inspection and repair": "tank_inspection",
  "Wellhead / Christmas tree valve maintenance": "wellhead_valve_maintenance",
  "Conveyor maintenance / belt replacement": "conveyor_maintenance",
  "Crusher / mill maintenance": "crusher_mill_maintenance",
  "Building electrical installation": "building_electrical_installation",
  "Generator / diesel engine maintenance": "generator_maintenance",
  "Transformer inspection / oil handling": "transformer_maintenance",
  "Water treatment / chlorine handling": "water_treatment_chlorine",
  "Laboratory work (chemicals, samples)": "laboratory_work",
  "Commercial kitchen / catering": "kitchen_catering",
  "Warehouse racking inspection / repair": "warehouse_racking_inspection",
  "Road tanker loading / unloading": "road_tanker_loading",
  "Vehicle workshop maintenance": "vehicle_workshop_maintenance",
  "Sewer / drain maintenance": "sewer_drain_maintenance",
  "Land surveying / geotechnical fieldwork": "land_surveying_fieldwork",
  "Concrete pumping and placing": "concrete_pumping",
  "Scaffold inspection / tagging": "scaffold_inspection",
  "Internal tank / steelwork coating": "painting_tanks_coating",
  "Hot tapping (live pipeline connection)": "hot_tapping",
  "Cooling tower / boiler water dosing": "chemical_dosing_cooling",
  "Data centre / server room work": "data_centre_work",
  "Working near live traffic": "working_near_live_traffic",
  "Tunnelling / shotcrete works": "shotcrete_tunnel",
  "Welding inspection / NDT (non-radiographic)": "welding_inspection_ndt",
  "Site safety inspection / audit": "workplace_inspection_audit",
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
export function assembleStep(m, stepText, used = new Set(), pos = null) {
  if (!m || !Array.isArray(m.hazards)) return null;
  const a = stem(stepText);
  const groups = new Map();
  for (const h of m.hazards) { if (!groups.has(h.work_step)) groups.set(h.work_step, []); groups.get(h.work_step).push(h); }
  const scored = [];
  for (const [name, rows] of groups) {
    const b = stem(name); let inter = 0; for (const t of a) if (b.has(t)) inter++;
    const score = inter / Math.min(a.size, b.size || 1) * 0.6 + inter / Math.max(a.size, b.size || 1) * 0.4;
    if (inter >= 1) scored.push({ rows, score });
  }
  scored.sort((x, y) => y.score - x.score);
  const lexical = scored.length && scored[0].score >= 0.25;
  let pool = [];
  if (lexical) { pool = [...scored[0].rows]; if (scored[1] && scored[1].score >= scored[0].score * 0.5) pool.push(...scored[1].rows); }
  // Positional fallback: map step i of n onto the master's own step sequence when words do not match well enough.
  if (pool.length < 3 && pos && Array.isArray(m.steps) && m.steps.length) {
    const M = m.steps.length, j = Math.round(pos.i * (M - 1) / Math.max(pos.n - 1, 1));
    const key0 = h => h.source + "|" + h.mechanism;
    const order = [...Array(M).keys()].sort((p, q) => Math.abs(p - j) - Math.abs(q - j) || p - q);
    const fresh0 = pool.filter(h => !used.has(key0(h)));
    const cand = [], reuse = [];
    for (const k of order) for (const h of (groups.get(m.steps[k]) || [])) { if (pool.includes(h)) continue; (used.has(key0(h)) ? reuse : cand).push(h); }
    pool = [...fresh0];
    for (const h of cand) { if (pool.length >= 4) break; pool.push(h); }
    for (const h of reuse) { if (pool.length >= 3) break; pool.push(h); }
  }
  if (!pool.length) return null;
  const key = h => h.source + "|" + h.mechanism;
  const fresh = pool.filter(h => !used.has(key(h)));
  if (fresh.length >= 3) pool = fresh;
  const pick = [...pool].sort((x, y) => y.L * y.S - x.L * x.S).slice(0, 6);
  pick.forEach(h => used.add(key(h)));
  return pick.map(h => ({
    work_step: stepText, hazard_category: h.category, hazard_source: h.source, exposure_mechanism: h.mechanism,
    persons_exposed: Array.isArray(h.persons) ? h.persons : [h.persons].filter(Boolean),
    potential_consequences: h.consequences || [], existing_controls: h.existing && h.existing.some(x => !/^\(to be confirmed\)$/i.test(x)) ? h.existing : ["Site permit-to-work and safe-system-of-work arrangements (to be confirmed on site)"],
    initial_likelihood: h.L, initial_severity: h.S, residual_likelihood: h.rL, residual_severity: h.rS,
    initial_risk: "PENDING", additional_controls: h.controls || [], control_owner: h.owner || "Performing Authority",
    action_due: h.due || "Before work starts", verification: h.verify || "Supervisor check and sign-off", residual_risk: "PENDING"
  }));
}
// ---- Input-driven general sections and condition hazards (no model call) ----
const has = (txt, re) => re.test(String(txt || "").toLowerCase());
const COND = [
  { re: /height|above 2/, key: /height|fall/, cat: "Physical - work at height", src: "Work above 2 m or near an open edge", mech: "Fall of person or dropped object from height", cons: ["Fatal fall injury", "Struck-by dropped object"], L: 3, S: 5, ctl: ["Elimination: do the task at ground level where possible", "Engineering: scaffold or MEWP with guardrails; toe boards and tool lanyards", "PPE: full-body harness with double lanyard, anchored above head height", "Administrative: work-at-height permit, rescue plan, barricade the area below"], rL: 1, rS: 5, owner: "Work Supervisor", ppe: "Full-body harness with double lanyard (work at height)" },
  { re: /confined/, key: /confined|atmosphere/, cat: "Health - confined space", src: "Entry to a confined space", mech: "Oxygen deficiency, toxic or flammable atmosphere; difficult rescue", cons: ["Asphyxiation", "Fatality of entrant or rescuer"], L: 3, S: 5, ctl: ["Elimination: avoid entry by working from outside", "Engineering: isolate, purge, ventilate and gas test before and during entry", "Administrative: confined space permit, standby person, rescue plan and equipment in place", "PPE: personal gas monitor, escape set where required"], rL: 1, rS: 5, owner: "Permit Issuer", ppe: "Personal 4-gas detector and escape set (confined space)" },
  { re: /hot work|ignition/, key: /ignition|hot work|fire/, cat: "Fire and explosion - ignition source", src: "Hot work or ignition sources near flammables", mech: "Sparks or heat ignite hydrocarbons or combustibles", cons: ["Fire or explosion", "Burns"], L: 3, S: 5, ctl: ["Elimination: use cold methods where practicable", "Engineering: gas test, spark containment and fire blankets", "Administrative: hot work permit, fire watch for at least 30 minutes after work", "PPE: flame-resistant coveralls; fire extinguisher at the work area"], rL: 1, rS: 5, owner: "Performing Authority", ppe: "Flame-resistant coveralls and welding PPE (hot work)" },
  { re: /live electric/, key: /electric|shock/, cat: "Energy - electrical", src: "Live electrical equipment nearby", mech: "Contact with live parts or damaged cables", cons: ["Electric shock", "Arc flash burns"], L: 2, S: 5, ctl: ["Elimination: isolate and lock off electrical supply", "Engineering: RCD protection; inspected cables and tools", "Administrative: electrical permit; only competent persons work on electrical equipment", "PPE: insulated gloves and tools where required"], rL: 1, rS: 5, owner: "Electrical Authorised Person", ppe: "" },
  { re: /lifting/, key: /lift|crane|suspended/, cat: "Physical - lifting operations", src: "Lifting operations in or near the work area", mech: "Dropped or swinging load; struck by lifted equipment", cons: ["Crush injury", "Fatality"], L: 3, S: 5, ctl: ["Engineering: certified lifting gear with valid inspection tags", "Administrative: lift plan, competent rigger and banksman, exclusion zone under loads", "Administrative: no personnel under suspended loads"], rL: 1, rS: 5, owner: "Lifting Supervisor", ppe: "" },
  { re: /chemical/, key: /chemical|toxic|hazardous substance/, cat: "Chemical - hazardous substances", src: "Hazardous chemicals in the work area", mech: "Skin or eye contact, inhalation, splash", cons: ["Chemical burns", "Respiratory harm"], L: 3, S: 4, ctl: ["Elimination or substitution with a less hazardous product", "Engineering: ventilation and closed transfer", "Administrative: SDS available, briefing on hazards, emergency wash available", "PPE: chemical-resistant gloves, goggles and respiratory protection as per SDS"], rL: 1, rS: 4, owner: "Work Supervisor", ppe: "Chemical-resistant gloves and goggles per SDS" },
  { re: /noise/, key: /noise|hearing/, cat: "Health - noise", src: "Noisy tools or equipment", mech: "Prolonged exposure above the site limit", cons: ["Noise-induced hearing loss"], L: 3, S: 3, ctl: ["Engineering: quieter tools, maintained equipment", "Administrative: limit exposure time; mark noise zones", "PPE: hearing protection rated for the measured noise level"], rL: 1, rS: 3, owner: "Work Supervisor", ppe: "Hearing protection (noise)" },
  { re: /extreme heat|cold|heat or cold/, key: /heat|cold|temperature/, cat: "Health - thermal stress", src: "Extreme heat or cold", mech: "Heat stress or cold exposure over a shift", cons: ["Heat exhaustion", "Hypothermia", "Reduced concentration"], L: 3, S: 3, ctl: ["Administrative: work-rest cycles, shaded or heated rest area, drinking water", "Administrative: buddy checks and supervisor monitoring", "PPE: climate-appropriate clothing"], rL: 2, rS: 2, owner: "Work Supervisor", ppe: "" },
  { re: /night|poor lighting/, key: /light|night|visib/, cat: "Physical - poor visibility", src: "Night work or poor lighting", mech: "Reduced visibility of hazards and moving equipment", cons: ["Slips, trips and falls", "Struck-by incident"], L: 3, S: 3, ctl: ["Engineering: portable lighting of the work area and access routes (ATEX-rated where required)", "Administrative: extra supervision and a pre-start walk-down", "PPE: high-visibility clothing"], rL: 2, rS: 2, owner: "Work Supervisor", ppe: "High-visibility clothing (night or poor light)" },
  { re: /wind|rain|rough sea/, key: /weather|wind|rain|sea/, cat: "Environmental - weather", src: "Wind, rain or rough sea", mech: "Weather limits safe working, wet and slippery surfaces", cons: ["Slips and falls", "Loss of control of loads"], L: 3, S: 3, ctl: ["Administrative: agree weather limits in the permit; stop work when exceeded", "Engineering: temporary shelter and non-slip walkways", "PPE: waterproofs and slip-resistant boots"], rL: 2, rS: 2, owner: "Permit Issuer", ppe: "Waterproof clothing (weather)" },
  { re: /moving vehicle|mobile plant/, key: /vehicle|mobile plant|traffic/, cat: "Physical - vehicles and mobile plant", src: "Moving vehicles or mobile plant near the work area", mech: "Struck by or trapped by vehicle", cons: ["Crush injury", "Fatality"], L: 2, S: 5, ctl: ["Engineering: physical barriers and segregated walkways", "Administrative: banksman, traffic plan, reversing controls", "PPE: high-visibility clothing"], rL: 1, rS: 5, owner: "Work Supervisor", ppe: "" },
  { re: /limited access|escape/, key: /escape|egress|access/, cat: "Physical - limited access or escape", src: "Restricted access and escape route", mech: "Delayed escape or rescue", cons: ["Delayed escape in emergency", "Injury during evacuation"], L: 2, S: 4, ctl: ["Administrative: identify two escape routes and keep them clear", "Administrative: brief the crew on muster and rescue arrangements", "Engineering: lighting and signage on the escape route"], rL: 1, rS: 4, owner: "Work Supervisor", ppe: "" },
  { re: /heavy manual/, key: /manual|ergonomic|lifting by hand/, cat: "Ergonomic - manual handling", src: "Heavy manual handling", mech: "Awkward posture or heavy loads", cons: ["Back and musculoskeletal injury"], L: 4, S: 3, ctl: ["Elimination: use mechanical aids", "Administrative: team lift, weight limits, rotate tasks", "Administrative: manual handling briefing"], rL: 2, rS: 2, owner: "Work Supervisor", ppe: "" }
];
const COND_EXISTING = {
  "Physical - work at height": ["Work at height policy, permit and rescue arrangements", "Access equipment and harnesses inspected on a schedule"],
  "Health - confined space": ["Confined space entry procedure and permit system", "Gas detection and rescue arrangements held on site"],
  "Fire and explosion - ignition source": ["Hot work permit system and fire-watch arrangements", "Fire extinguishers and site emergency response plan"],
  "Energy - electrical": ["Isolation and lock-out/tag-out procedure", "Periodic inspection and testing of equipment; RCD protection"],
  "Physical - lifting operations": ["Lifting procedure with certified equipment and examination records", "Appointed person, certified operator and rigger"],
  "Chemical - hazardous substances": ["Chemical register with safety data sheets and labelled containers", "Eyewash, first aid and spill-response arrangements"],
  "Health - noise": ["Noise assessment and hearing protection zones", "Planned maintenance of equipment"],
  "Health - thermal stress": ["Welfare arrangements: drinking water, shade or heated rest area", "Work-rest guidance in the site rules"],
  "Physical - poor visibility": ["Site lighting plan and high-visibility clothing rule", "Marked access routes"],
  "Environmental - weather": ["Weather limits and stop-work rules in the site rules", "Daily forecast check by the supervisor"],
  "Physical - vehicles and mobile plant": ["Site traffic management plan and speed limits", "Trained, authorised operators; reversing aids"],
  "Physical - limited access or escape": ["Marked escape routes and emergency plan", "Emergency communication arrangements"],
  "Ergonomic - manual handling": ["Manual handling training and mechanical aids on site", "Task rotation and rest breaks"],
};
const EMERG = [
  [/alarm|muster/, "Alarm and muster point briefed to all crew"], [/first aid/, "Trained first aider on site"], [/rescue/, "Rescue team or rescue plan in place"],
  [/extinguisher/, "Fire extinguishers at the work area"], [/spill/, "Spill kit available"], [/radio|phone/, "Radio or phone communication"],
  [/shower|eyewash/, "Emergency shower and eyewash"], [/medevac|standby vessel/, "Medevac or standby vessel route (offshore)"]
];
export function conditionRows(m, intake, stepList, rows) {
  const out = [], cond = String(intake.conditions || "").toLowerCase();
  const fallbackStep = () => stepList.find(s => /break|open|install|execute|carry|remove|replace/i.test(s)) || stepList[Math.floor(stepList.length / 2)] || stepList[0];
  // Put each condition hazard on the step it most plausibly belongs to (by words in the step text).
  const STEP_HINT = { "Physical - work at height": /height|scaffold|roof|ladder|erect|dismantl|strip|install|cladding/, "Health - confined space": /confined|enter|entry|tank|vessel|clean/, "Fire and explosion - ignition source": /weld|cut|burn|hot|grind|flame|torch/, "Energy - electrical": /electric|isolat|energi|connect|test|cable|wiring/, "Physical - lifting operations": /lift|crane|hoist|rig|position|erect|install|dismantl/, "Chemical - hazardous substances": /clean|paint|coat|wash|chemical|solvent|dispos|treat|blast/, "Health - noise": /cut|break|grind|drill|strip|dismantl|demoli|blast|machin|hammer/, "Physical - vehicles and mobile plant": /access|deliver|transport|load|mobilis|exclusion|traffic|haul|remove|site/, "Environmental - weather": /outdoor|roof|height|lift|erect|excavat/, "Physical - poor visibility": /night|access|set up|mobilis/, "Ergonomic - manual handling": /handl|carry|load|install|strip|remove|assembl|fit/, "Health - thermal stress": /outdoor|roof|weld|blast|erect|strip/, "Physical - limited access or escape": /access|enter|entry|confined|tank|vessel/ };
  const pickStep = (cat) => { const re = STEP_HINT[cat]; return (re && stepList.find(st => re.test(st.toLowerCase()))) || fallbackStep(); };
  for (const c of COND) {
    if (!has(cond, c.re)) continue;
    if (rows.some(r => c.key.test((r.hazard_category + " " + r.hazard_source + " " + r.exposure_mechanism).toLowerCase()))) continue;
    out.push({ work_step: pickStep(c.cat), hazard_category: c.cat, hazard_source: c.src, exposure_mechanism: c.mech, persons_exposed: ["Work crew"], potential_consequences: c.cons, existing_controls: (COND_EXISTING[c.cat] || ["Site safe system of work and permit arrangements"]).map(x => x + " (to be confirmed on site)"), initial_likelihood: c.L, initial_severity: c.S, residual_likelihood: c.rL, residual_severity: c.rS, initial_risk: "PENDING", additional_controls: c.ctl, control_owner: c.owner, action_due: "Before work starts (hold point)", verification: "Supervisor check and permit sign-off", residual_risk: "PENDING" });
  }
  return out;
}
export function buildGeneral(m, intake, stepList) {
  const cond = String(intake.conditions || "").toLowerCase(), permits = String(intake.permits || ""), emergency = String(intake.emergency || "").toLowerCase();
  const task = String(intake.task || m.title || "Work activity").trim(), loc = String(intake.location || "").trim();
  const ppe = [...(m.ppe || [])];
  for (const c of COND) if (c.ppe && has(cond, c.re) && !ppe.some(p => p.toLowerCase().includes(c.ppe.slice(0, 12).toLowerCase()))) ppe.push(c.ppe);
  const emergencyList = [...(m.emergency || [])];
  const missing = [];
  const offshore = has([loc, cond, task, m.title].join(" "), /offshore|platform|vessel|rig\b|\bsea\b|marine/);
  const unconfirmed = EMERG.filter(([re, label]) => !has(emergency, re) && (offshore || !/offshore/.test(label))).map(([, label]) => label.replace(/ \(offshore\)/, ""));
  if (unconfirmed.length) {
    // An arrangement the client did not confirm must not also appear as a statement of fact.
    for (let i = emergencyList.length - 1; i >= 0; i--) if (unconfirmed.some(u => emergencyList[i].toLowerCase().startsWith(u.toLowerCase()) || u.toLowerCase().startsWith(emergencyList[i].toLowerCase()))) emergencyList.splice(i, 1);
    emergencyList.push("PROPOSED, to be confirmed before work: " + unconfirmed.join("; "));
    missing.push("Emergency arrangements not confirmed in the intake: " + unconfirmed.join("; "));
  }
  if (!loc) missing.push("Site and work area not supplied");
  if (!String(intake.people || "").replace(/^a crew of [^;]*;?\s*/i, "").trim()) missing.push("Crew names, roles and competence records not supplied");
  if (!permits.trim()) missing.push("Permit types and numbers not supplied");
  const mtx = String(intake.risk_matrix || "Standard 5x5");
  const flam = has(cond, /flammable|pressuri/) || m.id === "line_breaking" || m.id === "hot_work" || m.id === "pressure_test" || m.id === "tank_cleaning";
  const simopsOn = has(cond, /simops|simultaneous/);
  const pr = m.profile || {};
  return {
    title: "Risk Assessment - " + task,
    scope: task + (loc ? " at " + loc : "") + ". Covers: " + stepList.join("; ") + ".",
    activity_summary: "This assessment covers " + task.toLowerCase() + (loc ? " at " + loc : "") + ", carried out in " + stepList.length + " steps by " + (intake.people && intake.people.trim() ? intake.people.trim() : "the work crew") + (intake.equipment && intake.equipment.trim() ? " using " + intake.equipment.trim() : "") + ". Conditions identified: " + (intake.conditions && intake.conditions.trim() ? intake.conditions.trim() : "none declared") + ". Permits: " + (permits.trim() || "to be confirmed") + ". " + (pr.method ? pr.method + " " : "") + "Controls follow the hierarchy of controls and every proposed rating is to be confirmed by the assessment team.",
    work_steps: stepList.map(s => ({ step: s })),
    competence_and_training: m.competence || [],
    ppe_schedule: ppe,
    emergency_arrangements: emergencyList,
    monitoring_and_review: [...(pr.monitoring || ["Supervisor monitors controls throughout the task and records deviations"]), ...(pr.hold_points ? ["Hold points: " + pr.hold_points.join("; ")] : []), "Stop work and re-assess if conditions, crew or scope change", "Review this assessment after completion, after any incident or near miss, and at the next scheduled revision", "Lessons learned shared at the next toolbox talk"],
    assumptions: ["Ratings and controls are proposed from an expert-reviewed base and adapted to the information supplied", ...(pr.assumptions || []), "Equipment, crew and permits are as stated in the intake; anything marked 'to be confirmed' must be verified before issue"],
    missing_information: missing,
    risk_matrix: mtx,
    review_checks: ["Competent person has reviewed every hazard and control against actual site conditions", ...(pr.review_checks || ["Isolation and permit details confirmed on site"]), "Crew briefed and signed on to the assessment", "Emergency arrangements verified at the work location"],
    life_saving_rules_screen: m.life_saving_rules || [],
    process_safety_considerations: flam ? (m.process_safety || []) : (m.process_safety || []).slice(0, 2),
    simops_interfaces: simopsOn || (m.simops || []).length ? (m.simops || []) : ["No simultaneous operations declared; confirm with the area authority before work starts"],
    environmental_controls: m.environmental || [],
    stop_work_triggers: m.stop_work || [],
    references_and_basis: m.references && m.references.length ? m.references : ["IOGP Life-Saving Rules (public version)", "ISO 45001", "UK HSE: Five steps to risk assessment"]
  };
}

// Method statement assembled in code from the same expert library (no model call).
const strip = s => String(s || "").replace(/^(Elimination|Substitution|Engineering|Administrative|PPE):\s*/i, "").trim();
const cap = s => { s = String(s || "").trim(); return s ? s[0].toUpperCase() + s.slice(1) : s; };
const dot = s => { s = cap(s); return s && !/[.!?]$/.test(s) ? s + "." : s; };
// Hashes of general-purpose controls: hazard-specific controls are listed before them.
const GENERIC = new Set("1189aa31 1479324d 166701cc 18324060 19b87186 1b03da7b 1c49e5ac 1e2b683a 1eac5231 201807eb 23451d39 23f5d7ec 24c79371 272e500e 278ca815 2936a375 296d6d43 296ef42d 29e2d22 2a26fcc6 2aafcc53 2c22400 2cbe2b32 2ef34d46 2f366413 319561fa 3462ff52 349e6645 3630ec8b 3852417b 38ff340d 394a2d1a 3feb41a2 414b458f 416fa9be 48754358 4905b5b4 4a42834e 4dead8e6 5051e8c3 50defa81 5735c42c 5737423b 58495e55 5a3b9071 5d15cf02 6069232f 636e919e 6384d148 6597104e 67284bad 67fd55fc 69cb255f 6a925a2a 6f0cd882 70f1286f 740e7be1 75608264 7982706 79918b0 79f45e0b 7c31f8bc 7c5d036b 7c6b3453 7cee9dab 7ddbd186 7e952ab 7e98b7bd 7efe376b 7fc51236 7fd82314 80607a89 80e0c1ef 84df4b5 868f2da 86d38f6d 894d4c3a 8a96c6e6 8af20e62 8b5bf1c6 8c53da7f 8d5bca9a 8e30523a 8f7723f 8f908855 8fd438a5 93c020e8 94acba99 95c97159 965c0b7d 986f7301 987d2a55 9ae838 9c23f8ca 9ca8c098 9dac4d61 9eb688a9 a4f21e7b a5e1003e a7511e12 a7aa073 a86ecb5c a87901e2 a9467028 b36469dc b3f3ab9e b4d3f180 b918e014 b9801281 bc41317a bd2326e8 bd267301 bd8de4d1 bfe0c0b3 c0e49b34 c370b828 c4206b5c c66761c6 cafc259f cd32fe76 cf4cbb4f d165be55 dafda6e4 df271c66 df4038d8 e1c97fcd e4040a1b e45d8eb9 e482932f e634f74e e937b84c e9b0a9dd e9e77f20 efb3bc54 f06b7813 f0c1316 f3e56a53 f4950e1b f84b364f f8e1d1ad f9cb9357 fd291fc3 fd8aad2b ff64ebd5 ffdb93d5".split(" "));
const fnv = t => { let h = 2166136261; for (const b of new TextEncoder().encode(t)) h = Math.imul(h ^ b, 16777619) >>> 0; return h.toString(16); };
const isGeneric = c => { const t = strip(c).toLowerCase(); return /this hazard/.test(t) || GENERIC.has(fnv(t)); };
const CROSS = /^(work differs from the plan|long shifts, noise|remote location, congested|cables, hoses, offcuts)/i;
const VERB = /^(do not|never|stop|keep|check|inspect|confirm|verify|test|retest|gas[- ]test|walk|tag|lock|isolate|drain|purge|vent|depressuri[sz]e|clean|clear|remove|replace|cover|seal|fit|set|use|wear|brief|agree|record|mark|locate|dig|hand dig|tighten|torque|loosen|lower|lift|raise|attach|secure|store|segregate|label|collect|contain|review|obtain|read|measure|monitor|maintain|ventilate|warm|allow|avoid|plan|prove|apply|open|close|shut|install|erect|dismantle|support|prop|brace|place|position|load|unload|park|drive|reverse|switch|discharge|earth|bond|connect|disconnect|flush|rinse|wash|dispose|return|report|notify|coordinate|communicate|barricade|restrict|limit|rotate|work|carry|move|pull|push|cut|grind|weld|paint|spray|mix|pour|cure|strike|compact|backfill|scan|survey|calculate|treat|classify|add|approve|appoint|assign|provide|post|sign|hold|release|leak[- ]test|increase|start|run|stay|stand|follow|write|take|identify|select|choose|control|protect|route|tie|tether|chock|sample|hang|pump|fill|refuel|relocate|extend|inert|warn|calibrate|adjust|reinstate|hand over|evacuate|wet|bag|double[- ]bag|assess|separate|reduce|split|schedule|train|stack|line up|align|log|count|tidy|sweep|vacuum|dry|heat|cool|prepare|make|define|give|ensure|share|wait|leave|look|listen|bleed|blank|spade|plug|cap )\b/i;
const NOUNISH = /^(work (at|area|platform|and|position|zone|rest|permit)|lift (plan|zone|equipment)|test (procedure|pack|lift|pressure|equipment|certificate)|load (chart|test|limit|moment|cell|rating|calculation)|record (of|sheet)|control(led)? (measures|area|zone|panel|room)|support (structure|from)|set[- ]?up|drive (guard|unit|belt)|limit switch|mark(ed|ing)|cut[- ]resistant|weld(ing|er)|position(ing|er)|clean(ing)? (area|plan|regime)|plan of|run[- ]off|dry[- ]?(powder|chemical)|heat[- ](resistant|stress)|cover(s|ed)\b|test (block|supply)|earth (leakage|fault|return)|report(ing)? (system|line)|sample (point|bottle|container)|place of|use of|hold point|store room|line of|paint (store|mixing)|check ?list|safety)/i;
const isAction = c => VERB.test(c) && !NOUNISH.test(c) && !/^(no|do not|never)\b.{0,3}$/i.test(c);
const WSTOP = new Set("work with that this from into site area limit limits where when before after each been have than then them they step steps person people required needed used using safe safety equipment exceeds contact worn wear against during supervisor crew".split(" "));
const wset = t => new Set((String(t || "").toLowerCase().match(/[a-z]{4,}/g) || []).filter(w => !WSTOP.has(w)).map(w => w.slice(0, 6)));
const near = (a, b) => { const x = wset(a), y = wset(b); if (!x.size || !y.size) return false; let n = 0; for (const t of x) if (y.has(t)) n++; return n / Math.min(x.size, y.size) >= 0.6; };
const uniqPush = (arr, c) => { if (c && !arr.some(x => near(x, c))) arr.push(c); };
// Splits a control into clauses but keeps short follow-ons ("record the findings") with the clause before them.
const clauses = t => { const out = []; for (const x of String(t).split(/;\s+/)) { if (out.length && x.trim().split(/\s+/).length < 5) out[out.length - 1] += "; " + x.trim(); else out.push(x.trim()); } return out; };
const PERMIT_FOR = [
  [/hot work/i, /weld|cutting|burn|grind|torch|hot work|flame|spark|ignit/i], [/confined/i, /confined|entry|enter|vessel|tank|manway/i], [/height/i, /height|scaffold|roof|ladder|mewp|harness|edge|erect/i],
  [/isolat|loto|lock/i, /isolat|depressur|lock|drain|energi|break|open|disconnect|dead|reinstat|de-isol/i], [/gas test/i, /\bgas\b|atmosphere|flammab|break|open|entry|enter|hot work|weld|vent/i],
  [/lift/i, /lift|crane|sling|rig|hoist|load/i], [/excavat/i, /excavat|trench|dig|shor|backfill|ground/i], [/electric/i, /electric|energi|cable|voltage|dead|circuit|switch/i]
];
const topSort = rows => rows.slice().sort((a, b) => (CROSS.test(a.hazard_source) - CROSS.test(b.hazard_source)) || (b.initial_likelihood * b.initial_severity) - (a.initial_likelihood * a.initial_severity));
// Library method template that belongs to a step: by words first, then by position when the step counts match.
function methodTemplate(m, st, i, n) {
  const ms = m.ms && Array.isArray(m.ms.steps) ? m.ms.steps : null;
  if (!ms || !ms.length) return null;
  const a = stem(st); let best = -1, bs = 0;
  (m.steps || []).forEach((ls, j) => { const b = stem(ls + " " + (ms[j]?.method || "")); let k = 0; for (const x of a) if (b.has(x)) k++; k = k / Math.max(a.size, 1) + (stem(ls).size && [...a].some(x => stem(ls).has(x)) ? 0.3 : 0) - Math.abs(j / Math.max(ms.length - 1, 1) - i / Math.max(n - 1, 1)) * 0.5; if (k > bs) { bs = k; best = j; } });
  if (best >= 0 && bs >= 0.35 && ms[best]) return ms[best];
  return ms[Math.round(i * (ms.length - 1) / Math.max(n - 1, 1))] || null;
}
export function buildMethodSteps(m, intake, stepList, stepRows) {
  const permits = String(intake.permits || "").split(/\s*[;\n]\s*/).filter(Boolean);
  const general = permits.filter(p => !PERMIT_FOR.some(([re]) => re.test(p)));
  const ppeAll = m.ppe || [], res = ((m.ms && m.ms.res) || []).filter(x => !/^permit/i.test(x)), usedTpl = new Set(), usedAct = [], usedKind = new Map();
  let prevCheck = "", holdsPrev = "";
  const isoIdx = stepList.map((x, k) => /isolat|depressur|lock|reinstat|energi/i.test(x) ? k : -1).filter(k => k >= 0), isoSpan = isoIdx.length > 1 ? [isoIdx[0], isoIdx[isoIdx.length - 1]] : [99, -1];
  return stepList.map((st, i) => {
    const rows = topSort(stepRows[i] || []), last = i === stepList.length - 1;
    let tpl = methodTemplate(m, st, i, stepList.length);
    if (tpl && usedTpl.has(tpl)) tpl = null; else if (tpl) usedTpl.add(tpl);
    const lead = tpl ? String(tpl.method).split(/(?<=[.!?])\s+/).map(dot).filter(Boolean) : [], acts = [];
    // The step-by-step sequence: operations named in the step, not repeated from earlier steps.
    const kinds = /^(office_workstation|kitchen_catering)$/.test(m.id) ? [] : activitiesFor(st, tpl ? tpl.method : ""), fresh = kinds.filter(k => !usedKind.has(k.id)), pickK = fresh.slice(0, 2), sequence = [];
    const same = !fresh.length && kinds.length ? usedKind.get(kinds[0].id) : 0;
    if (same) sequence.push("Follow the numbered actions of step " + same + " again for this step, together with the points below.");
    pickK.forEach((k, x) => { usedKind.set(k.id, i + 1); for (const a of pickK.length === 1 ? k.acts : x ? k.acts.slice(-4) : k.acts.slice(0, 5)) if (!sequence.some(q => near(q, a))) sequence.push(dot(a)); });
    const standing = [], ppeLine = [], stops = [];
    for (const r of rows) for (const c0 of (r.additional_controls || [])) {
      if (isGeneric(c0) || (CROSS.test(r.hazard_source) && acts.length + standing.length >= 5)) continue;
      const isPpe = /^PPE:/i.test(c0);
      for (const part of clauses(strip(c0))) {
        const c = part.trim(); if (c.length < 8) continue;
        if (isPpe) { uniqPush(ppeLine, c); continue; }
        if (/^stop\b|^no work\b/i.test(c)) { if (c.split(/\s+/).length > 4 && !/stop-work/i.test(c)) uniqPush(stops, c); continue; }
        if (c.split(/\s+/).length < 3 || /^[\w\s-]{0,34}\b(permit|record|certificate|procedure)s?$/i.test(c)) continue;
        if (isAction(c)) { if (acts.length < (same ? 8 : 5) && !usedAct.some(x => x.toLowerCase() === c.toLowerCase()) && ![...lead, ...sequence, ...acts].some(x => near(x, c))) { acts.push(dot(c)); usedAct.push(c); } }
        else if (standing.length < 5 && ![...lead, ...sequence, ...acts].some(x => near(x, c))) uniqPush(standing, c);
      }
    }
    const lines = lead.length ? [lead.join(" ")] : sequence.length ? [] : [dot(st)];
    if (same) lines.push(...sequence); else lines.push(...sequence.map((a, n) => (n + 1) + ". " + a));
    if (acts.length || standing.length) lines.push("Specific to this work:", ...[...acts, ...standing.map(dot)].slice(0, same ? 11 : 7).map(a => "- " + a), ...stops.slice(0, 1).map(x => "- " + dot(x)));
    const ctx = [st, tpl ? tpl.method : "", tpl ? tpl.hold : "", ...rows.map(r => r.hazard_category + " " + r.hazard_source), ...acts, ...standing].join(" ");
    const cw = wset(ctx), hit = t => [...wset(t)].filter(x => cw.has(x)).length;
    let need = res.filter(r => hit(r) > 0).slice(0, 6);
    if (!need.length) need = res.slice(0, 3);
    const ppe = [...ppeLine.slice(0, 3)]; for (const p of ppeAll) if (ppe.length < 4 && hit(p) > 1) uniqPush(ppe, p);
    const roles = {}; for (const r of rows) if (!CROSS.test(r.hazard_source)) { const o = r.control_owner || "Work Supervisor"; roles[o] = (roles[o] || 0) + 1; }
    const role = (tpl && tpl.role) || Object.entries(roles).sort((a, b) => b[1] - a[1])[0]?.[0] || "Work Supervisor";
    const support = Object.keys(roles).filter(r => !near(r, role) && !role.toLowerCase().includes(r.toLowerCase())).filter((r, k, a) => !a.some((x, j) => j !== k && x !== r && x.toLowerCase().includes(r.toLowerCase()))).slice(0, 2);
    const pHit = permits.filter(p => PERMIT_FOR.some(([re, k]) => re.test(p) && k.test(st + " " + (tpl ? tpl.hold : "") + " " + rows.filter(r => !CROSS.test(r.hazard_source)).slice(0, 3).map(r => r.hazard_category).join(" "))));
    // An isolation stays in force from the step that applies it to the step that removes it.
    for (const p of permits) if (PERMIT_FOR[3][0].test(p) && !pHit.includes(p) && i > isoSpan[0] && i < isoSpan[1]) pHit.push(p);
    const pList = [...((i === 0 || last || !pHit.length) ? general : []), ...pHit];
    const holds = []; if (tpl && tpl.hold) holds.push(cap(tpl.hold));
    for (const r of rows) if (holds.length < 3 && /hold point/i.test(String(r.action_due || "")) && !CROSS.test(r.hazard_source)) { const name = String(r.hazard_category || "").replace(/^[^-]*-\s*/, ""); const t = cap(String(r.verification || name + " controls checked").replace(/\.$/, "")) + "; released by the " + (r.control_owner || "supervisor"); if (!holds.some(h => near(h, t) || near(h, name))) holds.push(t); }
    const checks = []; if (tpl && tpl.check) checks.push(cap(tpl.check)); for (const r of rows) if (checks.length < 4 && r.verification && !CROSS.test(r.hazard_source) && !/^(observation|check)$/i.test(r.verification.trim())) uniqPush(checks, cap(r.verification));
    const pre = []; pre.push(i === 0 ? "Risk assessment and this method statement briefed to the crew and signed" : "Step " + i + " complete and accepted" + (prevCheck ? " (" + prevCheck[0].toLowerCase() + prevCheck.slice(1) + ")" : " by the supervisor"));
    if (i === 0) for (const p of ((m.ms && m.ms.pre) || []).filter(x => /permit|certificate|plan|survey|approv|trained|competent|brief/i.test(x)).slice(0, 2)) uniqPush(pre, cap(p));
    else if (tpl && kinds.length && usedKind.size && holdsPrev) pre.push("Hold point of step " + i + " released: " + holdsPrev[0].toLowerCase() + holdsPrev.slice(1));
    prevCheck = checks[0] || ""; holdsPrev = tpl && tpl.hold && !/^stop/i.test(tpl.hold) ? tpl.hold : "";
    return {
      step: st, method: lines.join("\n"),
      responsible_role: role + (support.length ? " (with " + support.join(", ") + ")" : ""),
      resources: [...need.map(cap), ...ppe.map(p => "PPE: " + p)],
      prerequisites: pre,
      permits_isolations: pList.length ? pList : [permits.length ? "General permit conditions apply; no separate certificate identified for this step" : "To be confirmed with the area authority before this step"],
      hazards_controls: rows.filter((r, k) => k < 5 && (k < 3 || !CROSS.test(r.hazard_source))).map(r => { const cs = (r.additional_controls || []).filter(c => !/this hazard/i.test(c)); const sp = cs.filter(c => !isGeneric(c)), ge = cs.filter(isGeneric); return cap(String(r.hazard_category || "").replace(/^[^-]*-\s*/, "")) + " (" + String(r.hazard_source || "").replace(/\.$/, "").toLowerCase() + "): " + [...sp, ...ge].slice(0, 4).map(strip).join("; "); }),
      hold_points: holds.length ? holds : ["No formal hold point; supervisor confirms the step is complete before the next one starts"],
      verification: checks.join("; ") || "Supervisor inspection recorded"
    };
  });
}
export function buildMethodStatement(m, intake, stepList, stepRows) {
  const task = String(intake.task || m.title || "Work activity").trim(), loc = String(intake.location || "").trim();
  const permits = String(intake.permits || "").split(/\s*[;\n]\s*/).filter(Boolean);
  const equipment = String(intake.equipment || "").trim();
  const crewAll = String(intake.people || "").trim(), crew = crewAll.replace(/^a crew of [^;]*;?\s*/i, "").trim();
  const ra = buildGeneral(m, intake, stepList), pr = m.profile || {};
  const seq = buildMethodSteps(m, intake, stepList, stepRows);
  const byRole = {}; seq.forEach((s, i) => { const r = s.responsible_role.replace(/ \(with.*$/, ""); (byRole[r] = byRole[r] || []).push(i + 1); });
  const all = topSort(stepRows.flat()).filter(r => !CROSS.test(r.hazard_source)), crit = [];
  for (const r of all) { if (crit.length >= 8) break; const sp = (r.additional_controls || []).filter(c => !isGeneric(c)).slice(0, 2).map(strip); if (sp.length) uniqPush(crit, "Step " + (stepList.indexOf(r.work_step) + 1) + ", " + String(r.hazard_category || "").replace(/^[^-]*-\s*/, "") + ": " + sp.join("; ")); }
  const cond = String(intake.conditions || "").trim();
  return {
    title: "Method Statement - " + task,
    purpose_scope: "This method statement sets out how the following work will be carried out safely and to an agreed sequence: " + task + (loc ? ", at " + loc : "") + ". It covers " + stepList.length + " steps, from \u201c" + stepList[0] + "\u201d to \u201c" + stepList[stepList.length - 1] + "\u201d. It applies to everyone involved in the work and is read together with the risk assessment and the work permit. Work outside this scope needs a revised method statement.",
    activity_summary: (crewAll ? "Carried out by " + crewAll : "Crew size and names to be confirmed") + (equipment ? ", using " + equipment : "") + ". Conditions identified: " + (cond || "none declared") + ". Permits: " + (permits.join(", ") || "to be confirmed") + ". " + (pr.method || ""),
    responsibilities: [
      ...Object.entries(byRole).map(([r, n]) => r + ": leads step" + (n.length > 1 ? "s " : " ") + n.join(", ")),
      ...(byRole["Work Supervisor"] ? [] : ["Work Supervisor: holds the pre-job briefing, stays with the work, checks each hold point and stops the work when conditions change"]),
      "Permit Issuer / Area Authority: issues and closes the permit and isolations and confirms the area is safe to start",
      "Crew members: follow this sequence, use the specified equipment and PPE and stop work when something is unsafe or unclear",
      "QHSE Representative: verifies on site that the method and controls are applied and records deviations",
      ...(crew ? ["Crew and competence as supplied: " + crew] : [])
    ],
    resources: [...(equipment ? ["As supplied: " + equipment] : []), ...((m.ms && m.ms.res) || []).length ? ["Proposed, to be confirmed by the supervisor: " + m.ms.res.join("; ")] : ["To be confirmed by the supervisor"]],
    ppe_schedule: ra.ppe_schedule || [],
    competence_and_training: ra.competence_and_training || [],
    prerequisites: [...((m.ms && m.ms.pre) || []).map(cap), "Risk assessment and this method statement briefed; every crew member has signed the briefing record", "Work area inspected, access and escape routes clear"],
    permits_isolations: permits.length ? permits : ["Not supplied; confirm permit and isolation requirements with the area authority before work"],
    work_sequence: seq,
    hold_points: (pr.hold_points || []).length ? [...pr.hold_points.map(cap), "A hold point is released only by the named role, in writing; work does not continue past it without release"] : ["Hold points are given for each step in the work sequence; each one is released in writing by the named role"],
    hazards_controls: crit.length ? crit : (m.hazards || []).slice(0, 6).map(h => (h.category || "") + ": " + strip((h.controls || [])[0] || "")),
    emergency: (ra.emergency_arrangements || []).join("\n"),
    handover: ["All steps complete and hold points signed; test and inspection records attached", "Tools, equipment and personnel accounted for", "Isolations removed in the agreed order and permits closed by the issuer", "Area cleaned, waste segregated and removed, any spill reported", "Work handed over to the area owner with outstanding items listed and signed"],
    life_saving_rules_screen: ra.life_saving_rules_screen || [],
    process_safety_barriers: ra.process_safety_considerations || [],
    simops_controls: ra.simops_interfaces || [],
    environmental_controls: ra.environmental_controls || [],
    stop_work_triggers: ra.stop_work_triggers || [],
    references_and_basis: ra.references_and_basis || [],
    assumptions: ["The method is proposed from an expert-reviewed base and adapted to the information supplied", ...(pr.assumptions || []), "Anything marked 'to be confirmed' or 'proposed' is verified on site before issue"],
    missing_information: [...(ra.missing_information || []), ...(equipment ? [] : ["Actual equipment, materials and certificates not supplied"])],
    review_checks: ["Competent person has walked the sequence against actual site conditions", ...(pr.review_checks || ["Isolation and permit details confirmed on site"]), "Crew briefed and signed on to this method statement", "Emergency arrangements verified at the work location"]
  };
}
