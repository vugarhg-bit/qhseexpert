// Expert Risk Assessment library: encrypted at rest in the repo, decrypted in memory with a Worker secret.
import { mapSteps, stepMatch, stageView, workSteps } from "./ra-lock.js";
import { english, isAdminStep } from "./step-words.js";
import { LIBRARY_ENC } from "./library-data.js";
import { RA_EXTRA_ENC } from "./ra-extra-data.js";
let cache = null, extra = null;
const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function load(env) {
  if (cache) return cache;
  // Since December 2026 the file uses the key of the method statement library; the older key is still tried.
  for (const secret of [env.AI_MS_LIBRARY_KEY, env.AI_LIBRARY_KEY].filter(Boolean)) try {
    const raw = b64(LIBRARY_ENC), key = await crypto.subtle.importKey("raw", b64(secret), "AES-GCM", false, ["decrypt"]);
    cache = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: raw.slice(0, 12) }, key, raw.slice(12))));
    return cache;
  } catch (e) { if (secret === env.AI_LIBRARY_KEY || !env.AI_LIBRARY_KEY) console.error("library decrypt failed", String(e).slice(0, 200)); }
  return null;
}
// Part 2 (tank erection, pipeline construction, well services) has its own file and uses the key of the method statement library.
async function loadExtra(env) {
  if (extra) return extra;
  if (!env.AI_MS_LIBRARY_KEY) return null;
  try {
    const raw = b64(RA_EXTRA_ENC), key = await crypto.subtle.importKey("raw", b64(env.AI_MS_LIBRARY_KEY), "AES-GCM", false, ["decrypt"]);
    extra = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: raw.slice(0, 12) }, key, raw.slice(12))));
    return extra;
  } catch (e) { console.error("library part 2 decrypt failed", String(e).slice(0, 200)); return null; }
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
  if (lib && lib[id]) return { id, ...lib[id] };
  const more = await loadExtra(env);
  return more && more[id] ? { id, ...more[id] } : null;
}
// Sentences that stand in many registers of the library: general rules added by theme. They fit a register, not always a short talk.
let general = null;
export async function generalControls(env) {
  if (general) return general;
  const n = new Map(); for (const lib of [await load(env), await loadExtra(env)]) for (const m of Object.values(lib || {})) for (const c of new Set((m.hazards || []).flatMap(h => h.controls || []))) if (c.length > 45) n.set(c, (n.get(c) || 0) + 1);
  return general = new Set([...n].filter(x => x[1] > 3).map(x => x[0]));
}
// Compact text for the prompt: hazards without the work-step wording so the model matches by meaning.
export function masterForSteps(m) {
  return JSON.stringify(m.hazards.map(h => ({ master_step: h.work_step, category: h.category, source: h.source, mechanism: h.mechanism, persons: h.persons, consequences: h.consequences, L: h.L, S: h.S, additional_controls: h.controls, owner: h.owner, due: h.due, verification: h.verify, residual_L: h.rL, residual_S: h.rS })));
}
export function masterForGeneral(m) {
  return JSON.stringify({ ppe: m.ppe, competence: m.competence, emergency: m.emergency, stop_work: m.stop_work, life_saving_rules: m.life_saving_rules, process_safety: m.process_safety, simops: m.simops, environmental: m.environmental });
}
// Code-first assembly (no model call): every library hazard stands once, at the user's step where it really arises.
const stem = s => new Set((String(s || "").toLowerCase().match(/[a-z]{4,}/g) || []).map(w => w.slice(0, 5)));
// Rows that are true for any stage of any work: they may move to a step that has no hazard of its own.
const ANY_STAGE = /^(Long shifts, noise, unclear signals|Remote location, congested work area|Cables, hoses, offcuts and tools left|Work differs from the plan or the area changes)/i;
// General rows of the library format, for a step that is only paperwork and for a step that would stand with one hazard.
const row = (category, source, mechanism, consequences, L, S, controls) => ({ category, source, mechanism, persons: ["Work crew"], consequences, L, S, controls, owner: "Work Supervisor", due: "Before the step starts", verify: "Supervisor check", rL: 1, rS: S });
const PAPERWORK = row("Physical - slips, trips and returning to the work area", "Walking back into the work area to photograph or record", "Attention on the camera or form instead of the ground, barriers, open edges and moving plant", ["Slip, trip or fall", "Entry into an area that is still unsafe"], 2, 2, ["Elimination: take photographs and readings for the record from a safe position, not from inside a barricaded or live area", "Administrative: enter only after the supervisor confirms the area is safe; stop walking while using a camera, phone or form", "Engineering: in a classified hazardous area use only a camera or device approved for that zone, or work under a permit for it"]);
const INFORMATION = row("Organisational - wrong or incomplete information", "Drawings, permit, isolation or site condition not checked at the work point", "The work is planned on information that does not match the plant or site", ["Wrong item or area worked on", "Uncontrolled hazard in later steps", "Rework and delay"], 3, 3, ["Administrative: walk the work area and compare it with the drawings, tags and permit before the next step", "Administrative: brief the crew on any difference; stop and revise the assessment when the plan no longer fits", "Administrative: the supervisor confirms the checks in the permit or briefing record"]);
const HANDLING = row("Ergonomic - handling, slips and trips", "Tools, materials and waste moved by hand in the work area", "Awkward lifting, uneven or wet ground, items left in walkways", ["Back or hand injury", "Slip, trip or fall"], 3, 2, ["Engineering: use trolleys or mechanical aids and share heavy or awkward loads", "Administrative: keep access and escape routes clear and clear waste as the work goes on", "PPE: cut-resistant gloves and safety footwear with slip-resistant soles"]);
export function placeHazards(m, steps) {
  const work = workSteps(m, steps);
  if (work.length < steps.length) { const placed = placeHazards(m, work); return placed && steps.map(s => work.includes(s) ? placed[work.indexOf(s)] : [PAPERWORK]); }
  m = stageView(m, steps);
  if (!m || !Array.isArray(m.hazards) || !steps.length) return null;
  const own = [...new Set([...(m.steps || []), ...m.hazards.map(h => h.work_step)])], map = mapSteps(own, steps), M = own.length, n = steps.length, out = steps.map(() => []), words = steps.map(s => stem(english(s)));
  m.hazards.forEach(h => { let i = map.get(h.work_step); if (!(i >= 0)) i = Math.round(own.indexOf(h.work_step) * (n - 1) / Math.max(M - 1, 1)); out[i].push(h); });
  const fits = (h, i) => { const t = stem([h.category, h.source, h.mechanism, h.work_step].join(" ")); let k = 0; for (const w of words[i]) if (t.has(w)) k++; return k; };
  // A row never travels far along the job, and what must be done before the work is never moved to a later step.
  const near = (a, b) => Math.abs(a - b) <= 0.5, may = (h, from, to) => Math.abs(from - to) <= Math.max(1, Math.floor(n / 3)) && !(to > from && /before (the )?(permit|mobilis|any work|work|stage)/i.test(h.due || ""));
  out.forEach((rows, i) => {
    if (rows.length) return;
    // Two steps of the user can be one stage of the library ("Lift columns", "Lift beams"): the second one gets the main hazards of that stage too.
    const twin = own.filter((_, j) => near(j / Math.max(M - 1, 1), i / Math.max(n - 1, 1))).map(name => [stepMatch(english(steps[i]), name), name]).sort((a, b) => b[0] - a[0])[0];
    if (twin && twin[0] >= 0.38) { rows.push(...m.hazards.filter(h => h.work_step === twin[1] && !ANY_STAGE.test(h.source)).sort((x, y) => y.L * y.S - x.L * x.S).slice(0, 3)); if (rows.length) return; }
    // A step without a hazard: first a row whose words belong to this step, then one that is true for any stage.
    let best = null;
    out.forEach((from, k) => { if (k !== i && from.length > 1) for (const h of from) { if (!may(h, k, i)) continue; const f = fits(h, i) - fits(h, k); if (f > 0 && (!best || f > best.f)) best = { f, h, k }; } });
    if (!best) out.forEach((from, k) => { if (!best && from.length > 1) { const h = from.find(x => ANY_STAGE.test(x.source)); if (h) best = { h, k }; } });
    if (best) { out[best.k].splice(out[best.k].indexOf(best.h), 1); rows.push(best.h); return; }
    const any = m.hazards.filter(x => ANY_STAGE.test(x.source)), h = any[i % Math.max(any.length, 1)] || out[Math.max(i - 1, 0)][0] || m.hazards[0];
    if (h) rows.push(h);
  });
  out.forEach((rows, i) => { if (rows.length === 1) rows.push(/^(plan|prepare|survey|review|brief|identify|classify|select|arrange|notify|check|pre-?use|inspect)/i.test(english(steps[i])) ? INFORMATION : HANDLING); });
  return out.map(r => r.sort((x, y) => y.L * y.S - x.L * x.S));
}
const plans = new WeakMap();
export function assembleStep(m, stepText, steps, i) {
  if (!m || !Array.isArray(m.hazards)) return null;
  let by = plans.get(m); if (!by) plans.set(m, by = new Map());
  const key = steps.join("\n"); if (!by.has(key)) { if (by.size > 20) by.clear(); by.set(key, placeHazards(m, steps)); }
  const pick = by.get(key)?.[i]; if (!pick || !pick.length) return null;
  return pick.map(h => ({
    work_step: stepText, hazard_category: h.category, hazard_source: h.source, exposure_mechanism: h.mechanism,
    persons_exposed: Array.isArray(h.persons) ? h.persons : [h.persons].filter(Boolean),
    potential_consequences: h.consequences || [], existing_controls: h.existing && h.existing.some(x => !/^\(to be confirmed\)$/i.test(x)) ? h.existing : ["Site permit-to-work and safe-system-of-work arrangements (to be confirmed on site)"],
    // Controls make a deadly event less likely; they do not make it harmless. A severity of 4 or 5 stays.
    initial_likelihood: h.L, initial_severity: h.S, residual_likelihood: h.rL, residual_severity: h.S >= 4 ? Math.max(h.S, h.rS) : h.rS,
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
  const work = workSteps(m, stepList), fallbackStep = () => work.find(s => /break|open|install|execute|carry|remove|replace/i.test(english(s))) || work[Math.floor(work.length / 2)] || work[0];
  // Put each condition hazard on the step it most plausibly belongs to (by words in the step text).
  const STEP_HINT = { "Physical - work at height": /height|scaffold|roof|ladder|erect|dismantl|strip|install|cladding/, "Health - confined space": /confined|enter|entry|tank|vessel|clean/, "Fire and explosion - ignition source": /weld|cut|burn|hot|grind|flame|torch/, "Energy - electrical": /electric|isolat|energi|connect|test|cable|wiring/, "Physical - lifting operations": /lift|crane|hoist|rig|position|erect|install|dismantl/, "Chemical - hazardous substances": /clean|paint|coat|wash|chemical|solvent|dispos|treat|blast/, "Health - noise": /cut|break|grind|drill|strip|dismantl|demoli|blast|machin|hammer/, "Physical - vehicles and mobile plant": /access|deliver|transport|load|mobilis|exclusion|traffic|haul|remove|site/, "Environmental - weather": /outdoor|roof|height|lift|erect|excavat/, "Physical - poor visibility": /night|access|set up|mobilis/, "Ergonomic - manual handling": /handl|carry|load|install|strip|remove|assembl|fit/, "Health - thermal stress": /outdoor|roof|weld|blast|erect|strip/, "Physical - limited access or escape": /access|enter|entry|confined|tank|vessel/ };
  const pickStep = (cat) => { const re = STEP_HINT[cat]; return (re && work.find(st => re.test(english(st).toLowerCase()))) || fallbackStep(); };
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
  const emergencyList = (m.emergency || []).map(x => /offshore|\bsea\b|vessel (crane|transfer)/i.test(loc + " " + task + " " + m.title) ? x : x.replace(/medevac route/i, "route to the nearest hospital"));
  const missing = [];
  const offshore = has([loc, task, m.title, cond.replace(/rough sea/g, "")].join(" "), /offshore|(oil|gas|production|drilling|fixed) platform|(supply|support|lay|crane) vessel|vessel (crane|transfer|deck)|drilling rig|jack-?up|fpso|\bsea\b|marine/);
  // Showers and spill kits are proposed only where the work or its conditions need them.
  const about = [cond, task, intake.equipment, m.title, ...m.hazards.map(h => h.category + " " + h.source + " " + h.mechanism)].join(" ");
  const wet = has(about, /chemical|\bacids?\b|caustic|alkal|solvent|corrosive|cement|wet concrete|epoxy|electrolyte|splash/), spill = has(about, /spill|\boils?\b|fuel|diesel|chemical|solvent|paint|hydrocarbon|bitumen|coolant/);
  const unconfirmed = EMERG.filter(([re, label]) => !has(emergency, re) && (offshore || !/offshore/.test(label)) && (wet || !/shower/.test(label)) && (spill || !/^Spill/.test(label))).map(([, label]) => label.replace(/ \(offshore\)/, ""));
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
    activity_summary: "This assessment covers " + (/^[A-Z][a-z]/.test(task) ? task[0].toLowerCase() + task.slice(1) : task) + (loc ? " at " + loc : "") + ", carried out in " + stepList.length + " steps by " + (intake.people && intake.people.trim() ? intake.people.trim() : "the work crew") + (intake.equipment && intake.equipment.trim() ? " using " + intake.equipment.trim() : "") + ". Conditions identified: " + (intake.conditions && intake.conditions.trim() ? intake.conditions.trim() : "none declared") + ". Permits: " + (permits.trim() || "to be confirmed") + ". " + (pr.method ? pr.method + " " : "") + (/hierarchy of controls/i.test(pr.method || "") ? "Every" : "Controls follow the hierarchy of controls and every") + " proposed rating is to be confirmed by the assessment team.",
    work_steps: stepList.map(s => ({ step: s })),
    competence_and_training: m.competence || [],
    ppe_schedule: ppe,
    emergency_arrangements: emergencyList,
    monitoring_and_review: [...(pr.monitoring || ["Supervisor monitors controls throughout the task and records deviations"]), ...(pr.hold_points ? ["Hold points: " + pr.hold_points.join("; ")] : []), "Stop work and re-assess if conditions, crew or scope change", "Review this assessment after completion, after any incident or near miss, and at the next scheduled revision", "Lessons learned shared at the next toolbox talk"],
    assumptions: ["Ratings and controls are proposed from an expert-reviewed base and adapted to the information supplied", ...(pr.assumptions || []).filter(a => !/^(equipment, crew and permits|anything marked)/i.test(a)), "Equipment, crew and permits are as stated in the intake; anything marked 'to be confirmed' must be verified before issue"],
    missing_information: missing,
    risk_matrix: mtx,
    review_checks: [...new Set(["Competent person has reviewed every hazard and control against actual site conditions", ...(pr.review_checks || ["Isolation and permit details confirmed on site"]), "Crew briefed and signed on to the assessment", "Emergency arrangements verified at the work location"])],
    life_saving_rules_screen: m.life_saving_rules || [],
    process_safety_considerations: flam ? (m.process_safety || []) : (m.process_safety || []).slice(0, 2),
    simops_interfaces: simopsOn || (m.simops || []).length ? (m.simops || []) : ["No simultaneous operations declared; confirm with the area authority before work starts"],
    environmental_controls: m.environmental || [],
    stop_work_triggers: m.stop_work || [],
    references_and_basis: m.references && m.references.length ? m.references : ["IOGP Life-Saving Rules (public version)", "ISO 45001", "UK HSE: Five steps to risk assessment"]
  };
}
