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
const low1 = s => { s = String(s || "").trim(); return s ? s[0].toLowerCase() + s.slice(1) : s; };
const strip = s => String(s || "").replace(/^(Elimination|Substitution|Engineering|Administrative|PPE):\s*/i, "").trim();
export function buildMethodStatement(m, intake, stepList, stepRows) {
  const task = String(intake.task || m.title || "Work activity").trim(), loc = String(intake.location || "").trim();
  const permits = String(intake.permits || "").split(/\s*[;,]\s*/).filter(Boolean);
  const equipment = String(intake.equipment || "").trim();
  const crew = String(intake.people || "").replace(/^a crew of [^;]*;?\s*/i, "").trim();
  const ra = buildGeneral(m, intake, stepList);
  const pr = m.profile || {};
  const holdsAll = (pr.hold_points || []).map(h => h);
  const seq = stepList.map((st, i) => {
    const rows = stepRows[i] || [];
    const top = rows.slice().sort((a, b) => (b.initial_likelihood * b.initial_severity) - (a.initial_likelihood * a.initial_severity));
    const ctl = [];
    for (const r of top) for (const c of (r.additional_controls || [])) { const t = strip(c); if (t && !/this hazard|shifts and breaks|fatigue|unfit, unwell/i.test(t) && !ctl.some(x => x.toLowerCase() === t.toLowerCase())) ctl.push(t); }
    const prep = ctl.filter(c => /^(permit|isolat|brief|inspect|check|verify|confirm|obtain|survey|structural survey|refurbishment|gas test|pre-|competent|work permit|lift plan)/i.test(c) || /\b(permit|certificate|survey|briefing|gas test)\b/i.test(c.slice(0, 60))).slice(0, 3);
    const doing = ctl.filter(c => !prep.includes(c)).slice(0, 4);
    const owners = {}; for (const r of top) { const o = r.control_owner || "Supervisor"; owners[o] = (owners[o] || 0) + 1; }
    const role = Object.entries(owners).sort((a, b) => b[1] - a[1])[0]?.[0] || "Supervisor";
    const holds = [...new Set(top.map(r => String(r.action_due || "")).filter(d => /hold point/i.test(d)))];
    const holdText = top.filter(r => /hold point/i.test(String(r.action_due || ""))).slice(0, 2).map(r => "Hold point: " + String(r.hazard_category || "").replace(/^[^-]*-\s*/, "").toLowerCase() + " controls verified before continuing");
    const ver = [...new Set(top.map(r => r.verification).filter(Boolean))].slice(0, 3).join("; ") || "Supervisor inspection";
    const sent = c => { c = c[0].toUpperCase() + c.slice(1); return /[.!?]$/.test(c) ? c : c + "."; };
    const method = "Scope of this step: " + st + ". " +
      (prep.length ? "Before starting: " + prep.map(sent).join(" ") + " " : "") +
      (doing.length ? "Carry out the step as follows: " + doing.map(sent).join(" ") + " " : "") +
      "Stop work and report to the supervisor if the conditions, equipment or scope differ from this method statement.";
    const ms = m.ms && Array.isArray(m.ms.steps) ? m.ms.steps : null;
    let tpl = null;
    if (ms) {
      const a = stem(st); let best = -1, bs = 0;
      (m.steps || []).forEach((ls, j) => { const b = stem(ls); let n = 0; for (const x of a) if (b.has(x)) n++; if (n > bs) { bs = n; best = j; } });
      if (best >= 0 && bs >= 2 && ms[best]) tpl = ms[best];
      else if (stepList.length === ms.length && ms[i] && bs >= 1) tpl = ms[i];
    }
    if (tpl) {
      const sent2 = x => { x = String(x || "").trim(); return x && !/[.!?]$/.test(x) ? x + "." : x; };
      const keyCtl = ctl.slice(0, 2).map(c => sent2(c[0].toUpperCase() + c.slice(1))).join(" ");
      return {
        step: st, method: sent2(tpl.method) + " Stop work and report to the supervisor if conditions, equipment or scope change.",
        responsible_role: tpl.role || role,
        resources: [...(equipment ? [equipment] : []), ...((m.ms.res || []).slice(0, 4)), ...(ra.ppe_schedule || []).slice(0, 2)],
        prerequisites: prep.length ? prep.map(c => c[0].toUpperCase() + c.slice(1)) : ((m.ms.pre || []).slice(0, 2).length ? (m.ms.pre || []).slice(0, 2) : ["Pre-job briefing held and the crew has read the risk assessment"]),
        permits_isolations: permits.length ? permits : ["Permit and isolation requirements to be confirmed before work"],
        hazards_controls: top.slice(0, 3).map(r => String(r.hazard_category || "") + ": " + strip((r.additional_controls || [])[0] || (r.existing_controls || [])[0] || "")),
        hold_points: tpl.hold ? [tpl.hold, ...holdText.slice(0, 1)] : holdText,
        verification: tpl.check || ver
      };
    }
    return {
      step: st, method, responsible_role: role,
      resources: [...(equipment ? [equipment] : []), ...(ra.ppe_schedule || []).slice(0, 3)],
      prerequisites: prep.length ? prep.map(c => c[0].toUpperCase() + c.slice(1)) : ["Pre-job briefing held and the crew has read the risk assessment"],
      permits_isolations: permits.length ? permits : ["Permit and isolation requirements to be confirmed before work"],
      hazards_controls: top.slice(0, 3).map(r => String(r.hazard_category || "") + ": " + strip((r.additional_controls || [])[0] || (r.existing_controls || [])[0] || "")),
      hold_points: holdText.length ? holdText : (i === 0 && holdsAll.length ? [holdsAll[0]] : []),
      verification: ver
    };
  });
  return {
    title: "Method Statement - " + task,
    purpose_scope: "This method statement describes how " + task.toLowerCase() + (loc ? " at " + loc : "") + " will be carried out safely, in " + stepList.length + " steps. It applies to all personnel involved and is read together with the risk assessment and the work permit.",
    responsibilities: [
      "Work Supervisor: leads the work, holds the pre-job briefing, checks controls at each step and stops work when conditions change",
      "Permit Issuer / Area Authority: issues and controls the permit and isolations and confirms the area is safe to start",
      "Crew members: work to this method statement, use the specified PPE and equipment and stop work when unsafe",
      "QHSE Representative: checks that the method is followed, audits controls and records deviations",
      ...(crew ? ["Crew and competence as supplied: " + crew] : [])
    ],
    resources: [...(equipment ? ["Equipment as supplied: " + equipment] : ["Equipment list to be confirmed by the supervisor"]), ...((m.ms && m.ms.res) || []).map(r => "Typical: " + r), ...(ra.ppe_schedule || []).map(p => "PPE: " + p)],
    prerequisites: [...((m.ms && m.ms.pre) || []), ...(ra.competence_and_training || []).map(c => "Competence: " + c), "Pre-job briefing completed and signed by every crew member", "Area inspected and hazards in the work area identified", "Risk assessment reviewed and understood by the crew"],
    permits_isolations: permits.length ? permits : ["Permit and isolation requirements not supplied; confirm with the area authority before work"],
    work_sequence: seq,
    hold_points: [...(pr.hold_points || []), "Work does not continue past a hold point until the competent person has signed it off"],
    hazards_controls: (m.hazards || []).slice(0, 8).map(h => (h.category || "") + ": " + strip((h.controls || [])[0] || "")),
    emergency: (ra.emergency_arrangements || []).join("; "),
    handover: ["Work area inspected, cleaned and left safe", "Permits closed and isolations removed or handed over", "Equipment and tools returned and recorded", "Waste removed and spills reported", "Handover recorded and signed by the supervisor"],
    life_saving_rules_screen: ra.life_saving_rules_screen || [],
    process_safety_barriers: ra.process_safety_considerations || [],
    simops_controls: ra.simops_interfaces || [],
    environmental_controls: ra.environmental_controls || [],
    stop_work_triggers: ra.stop_work_triggers || [],
    references_and_basis: ra.references_and_basis || [],
    assumptions: ra.assumptions || [],
    missing_information: ra.missing_information || [],
    review_checks: ra.review_checks || []
  };
}
