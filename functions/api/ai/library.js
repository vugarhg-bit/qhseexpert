// Expert Risk Assessment library: encrypted at rest in the repo, decrypted in memory with a Worker secret.
import { mapSteps, stepMatch, stageView, workSteps } from "./ra-lock.js";
import { english, isAdminStep } from "./step-words.js";
import { activityHazards } from "./activities.js";
import { LIBRARY_ENC } from "./library-data.js";
import { RA_EXTRA_ENC } from "./ra-extra-data.js";
let cache = null, extra = null;
const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function load(env) {
  if (cache) return cache;
  // Since December 2026 the file uses the key of the method statement library; the older key is still tried.
  for (const secret of [env.AI_MS_KEY_V3].filter(Boolean)) try {
    const raw = b64(LIBRARY_ENC), key = await crypto.subtle.importKey("raw", b64(secret), "AES-GCM", false, ["decrypt"]);
    cache = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: raw.slice(0, 12) }, key, raw.slice(12))));
    return cache;
  } catch (e) { if (true) console.error("data decrypt failed", String(e).slice(0, 200)); }
  return null;
}
// Part 2 (tank erection, pipeline construction, well services) has its own file and uses the key of the method statement library.
async function loadExtra(env) {
  if (extra) return extra;
  if (!env.AI_MS_KEY_V3) return null;
  try {
    const raw = b64(RA_EXTRA_ENC), key = await crypto.subtle.importKey("raw", b64(env.AI_MS_KEY_V3), "AES-GCM", false, ["decrypt"]);
    extra = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: raw.slice(0, 12) }, key, raw.slice(12))));
    return extra;
  } catch (e) { console.error("data part 2 decrypt failed", String(e).slice(0, 200)); return null; }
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
// Both parts of the library open with their keys (generate.js refuses to write a document without them).
export async function libraryReady(env) { return !!(await load(env)) && !!(await loadExtra(env)); }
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
// Does the library really know every step? A step it does not recognise still gets rows from assembleStep, but only general or borrowed ones.
export function knowsSteps(m, steps) {
  if (!m || !Array.isArray(m.hazards)) return false;
  const work = workSteps(m, steps), view = stageView(m, work);
  const own = [...new Set([...(view.steps || []).map(x => typeof x === "object" ? x.step : x), ...view.hazards.map(h => h.work_step)])];
  return work.every(s => {
    const en = english(s), words = stem(en);
    return own.some(name => stepMatch(en, name) >= 0.38) || view.hazards.some(h => [...stem(h.source + " " + h.mechanism)].filter(w => words.has(w)).length >= 2);
  });
}
// A step the chosen work does not know may stand in the library of another work. Only a close match counts.
export async function borrowSteps(env, steps) {
  const out = new Map();
  if (!steps.length) return out;
  const all = [await load(env), await loadExtra(env)].flatMap(lib => Object.entries(lib || {}));
  for (const step of steps) {
    const en = english(step), words = stem(en);
    let best = null;
    for (const [id, m] of all) for (const name of new Set((m.hazards || []).map(h => h.work_step))) {
      const shared = [...stem(name)].filter(w => words.has(w)).length, score = stepMatch(en, name);
      if (shared >= 2 && score >= 0.6 && (!best || score > best.score)) best = { score, id, m, name };
    }
    if (!best) {
      // No work in the library has this step: the hazards of its kind of operation.
      const kind = activityHazards(en);
      if (kind) out.set(step, { work: null, rows: kind.map(h => asRow(h, step)) });
      continue;
    }
    const hazards = best.m.hazards.filter(h => h.work_step === best.name).sort((a, b) => b.L * b.S - a.L * a.S).slice(0, 4);
    if (hazards.length >= 2) out.set(step, { work: best.id, rows: hazards.map(h => asRow(h, step)) });
  }
  return out;
}
const plans = new WeakMap();
export function assembleStep(m, stepText, steps, i) {
  if (!m || !Array.isArray(m.hazards)) return null;
  let by = plans.get(m); if (!by) plans.set(m, by = new Map());
  const key = steps.join("\n"); if (!by.has(key)) { if (by.size > 20) by.clear(); by.set(key, placeHazards(m, steps)); }
  const pick = by.get(key)?.[i]; if (!pick || !pick.length) return null;
  return pick.map(h => asRow(h, stepText));
}
export function asRow(h, stepText) {
  return {
    work_step: stepText, hazard_category: h.category, hazard_source: h.source, exposure_mechanism: h.mechanism,
    persons_exposed: Array.isArray(h.persons) ? h.persons : [h.persons].filter(Boolean),
    potential_consequences: h.consequences || [], existing_controls: h.existing && h.existing.some(x => !/^\(to be confirmed\)$/i.test(x)) ? h.existing : ["Site permit-to-work and safe-system-of-work arrangements (to be confirmed on site)"],
    // Controls make a deadly event less likely; they do not make it harmless. A severity of 4 or 5 stays.
    initial_likelihood: h.L, initial_severity: h.S, residual_likelihood: h.rL, residual_severity: h.S >= 4 ? Math.max(h.S, h.rS) : h.rS,
    initial_risk: "PENDING", additional_controls: h.controls || [], control_owner: h.owner || "Performing Authority",
    action_due: h.due || "Before work starts", verification: h.verify || "Supervisor check and sign-off", residual_risk: "PENDING"
  };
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
// A step of the client can name an operation that the selected type of work does not cover: pipes lowered by a machine inside an
// excavation job, welding inside an inspection job. These rows are added from the words of the step, unless it already has them.
const STEP_OPERATIONS = [
  { when: x => /\b(lower|lay|place|lift|sling|hoist|position|offload|unload)\w*\b/.test(x) && /\b(excavator|crane|hiab|forklift|telehandler|machine|sling|hoist)\w*\b/.test(x), has: /suspended|slung|under (a |the )?load/,
    cat: "Physical - lifting operations", rows: [
    ["Load slung from the machine while it is lowered into place", "Load swings, slips out of the slings or falls on a person below or beside it", ["Fatal crush injury", "Fractures", "Damage to services or the installed work"], 4, 5, 2, 5,
      ["Engineering: certified lifting point on the machine and certified slings, checked before use", "Administrative: lifting plan with one trained signaller; nobody under or next to the suspended load", "Administrative: tag lines used; hands kept off the load until it rests on its bed"], "Appointed person for lifting"],
    ["Person between the moving load or machine and a fixed object or edge", "Caught or crushed while guiding the load", ["Crush injury to hands, legs or body"], 3, 4, 2, 4,
      ["Engineering: exclusion zone around the machine and a planned position for the person receiving the load", "Administrative: the operator moves only on the signaller's signal and stops when sight is lost"], "Supervisor"]] },
  { when: x => /\bweld(s|ed|ing)?\b/.test(x) && !/inspect|test|examin|ndt|radiograph|check|record|review/.test(x), has: /fume|arc (flash|eye|radiation)|welding spark|hot work/,
    cat: "Health - welding fumes and arc radiation", rows: [
    ["Welding fumes, gases and arc radiation", "Fumes inhaled; arc seen by the welder or people nearby", ["Lung irritation and disease", "Arc eye and skin burns"], 3, 4, 2, 3,
      ["Engineering: local extraction or forced ventilation; welding screens around the job", "PPE: welding helmet, flame-resistant clothing and suitable respiratory protection"], "Welding supervisor"],
    ["Sparks, hot metal and electric current from welding", "Ignition of nearby material; electric shock from damaged leads or a poor return clamp", ["Fire", "Burns", "Electric shock"], 3, 5, 2, 4,
      ["Administrative: hot work permit, combustibles removed or covered, fire watch and extinguisher", "Engineering: inspected welding set and leads; return clamp fixed close to the weld"], "Permit holder"]] },
  { when: x => /confined space|enter inside|\b(enter|entry|inside|go into)\b.{0,40}\b(tank|vessel|manhole|pit|sewer|silo|chamber|duct)\b|\b(tank|vessel|manhole|pit|sewer|silo|chamber)\b.{0,30}\b(entry|inside)\b/.test(x), has: /confined|oxygen|toxic (gas|atmosphere)/,
    cat: "Health - confined space", rows: [
    ["Entry into a confined space", "Oxygen deficiency, toxic or flammable gas, or engulfment inside the space", ["Fatal asphyxiation or poisoning", "Fire or explosion"], 4, 5, 2, 5,
      ["Elimination: do the work from outside where possible", "Engineering: positive isolation, ventilation and continuous gas monitoring", "Administrative: entry permit, trained entrant and standby person, rescue plan ready before entry"], "Entry supervisor"]] },
  { when: x => /\b(ladder|scaffold\w*|roof\w*|mewp|cherry picker|scissor lift|at height|work platform)\b/.test(x), has: /fall|height|ladder|scaffold|roof edge/,
    cat: "Physical - work at height", rows: [
    ["Work at height from a ladder, scaffold, platform or roof", "Person falls; tools or materials fall on people below", ["Fatal injury", "Fractures", "Head injury"], 4, 5, 2, 4,
      ["Elimination: assemble or do the work at ground level where possible", "Engineering: inspected scaffold or platform with guard rails and toe boards; barriers below", "PPE: full-body harness clipped to a rated anchor where a fall can still occur"], "Supervisor"]] },
  { when: x => /\b(grind\w*|angle grinder|disc cut\w*)\b|\bcut\w*\b.{0,30}\b(steel|metal|bracket|pipe|concrete|beam|rebar)\b/.test(x), has: /grind|disc|spark|cut(ting)? (tool|equipment|blade)/,
    cat: "Mechanical - cutting and grinding", rows: [
    ["Cutting and grinding with power tools", "Disc breaks or tool kicks back; sparks and fragments thrown; noise and dust", ["Cuts and amputation", "Eye injury", "Fire"], 4, 4, 2, 4,
      ["Engineering: guard fitted, correct disc for the material and speed, work clamped", "Administrative: hot work permit where sparks can ignite anything; combustibles removed", "PPE: full face shield over safety glasses, gloves and hearing protection"], "Supervisor"]] },
  { when: x => /\b(dig|digging|excavat(e|es|ing|ion of))\b/.test(x), has: /collapse|buried|underground (service|cable)|excavat|trench|unsupported/,
    cat: "Physical - excavation", rows: [
    ["Buried cables and pipes where the ground is dug", "Service struck by tool or machine bucket", ["Electrocution", "Explosion or fire", "Flooding and loss of supply"], 4, 5, 2, 5,
      ["Administrative: permit to dig, service drawings and locator survey; hand dig near marked services"], "Permit holder"],
    ["Unsupported sides and open edge of the excavation", "Side collapses; person or vehicle falls in", ["Fatal burial", "Fractures"], 4, 5, 2, 5,
      ["Engineering: shoring, benching or battering suited to the ground and depth; edge barriers and safe access", "Administrative: competent person inspects before each shift"], "Competent person"]] },
  { when: x => /\b(connect\w*|disconnect\w*|terminat\w*|wire|wiring|replace\w*|install\w*|energi[sz]\w*)\b.{0,50}\b(power cable|electrical|distribution board|switchboard|switchgear|breaker|wiring|mcc)\b|\b(electrical|power) (connection|termination)\b/.test(x), has: /electric|live (part|conductor)|shock|arc flash|energi[sz]/,
    cat: "Energy - electrical", rows: [
    ["Electrical parts that are live or can be re-energised", "Contact with a live part or an arc during the work", ["Electrocution", "Arc burns", "Fire"], 4, 5, 2, 5,
      ["Elimination: isolate, lock out, tag and prove dead before touching", "Administrative: electrical permit; only authorised electricians do the work", "PPE: insulated tools, and arc-rated clothing and gloves for testing"], "Authorised electrical person"]] },
  { when: x => /\b(spray\w*|paint|paints|painting)\b/.test(x) && !/inspect|check|mark/.test(x), has: /paint|solvent|vapour|spray|isocyanate/,
    cat: "Chemical - paint and solvents", rows: [
    ["Paint, thinner and their vapour or spray mist", "Inhalation, skin and eye contact; vapour ignites", ["Respiratory harm", "Skin and eye injury", "Fire"], 3, 4, 2, 3,
      ["Engineering: ventilation; no ignition source in the spray area", "Administrative: safety data sheets read and containers closed when not in use", "PPE: respirator suited to the product, chemical gloves and eye protection"], "Supervisor"]] },
  { when: x => /\b(drive|drives|driving|transport\w*|deliver\w*)\b.{0,50}\b(truck|vehicle|lorry|pickup|van|trailer|road|to site)\b/.test(x), has: /vehicle|driv|traffic|road/,
    cat: "Physical - vehicles and mobile plant", rows: [
    ["Driving and moving vehicles with the load", "Collision, overturning, load shifting or a person struck while reversing", ["Fatal injury", "Fractures", "Property damage"], 3, 5, 2, 4,
      ["Engineering: load secured and within the vehicle rating", "Administrative: licensed and rested driver, journey plan and speed limits; banksman when reversing", "PPE: high-visibility clothing when out of the vehicle"], "Transport supervisor"]] },
  { when: x => /\bradiograph|\bx-?ray/.test(x) && !/review|report|film/.test(x), has: /radiation|radiograph|ionising/,
    cat: "Health - ionising radiation", rows: [
    ["Radiation source or X-ray set used for weld inspection", "Person inside the controlled area during an exposure, or source not retracted", ["Radiation injury", "Long-term cancer risk"], 3, 5, 1, 5,
      ["Administrative: radiation permit, licensed radiographer, controlled area barriered and cleared; work out of hours where possible", "Engineering: dose-rate meter and personal dosimeters; source accounted for after each exposure"], "Radiation safety officer"]] },
  { when: x => /\b(insert|remove|fit|swing|turn) (the )?(spade|blind|spectacle)\b|break\w* (the )?flange|flange break|de-?blind/.test(x), has: /line break|trapped|residual (pressure|product)|stored pressure|released/,
    cat: "Chemical - breaking containment", rows: [
    ["Pressure, gas or product left in the line when the joint is opened", "Release into the face and body as the bolts are slackened", ["Burns or poisoning", "Fire", "Eye injury"], 4, 4, 2, 4,
      ["Engineering: isolate, depressurise, drain, vent and prove zero before breaking", "Administrative: line-breaking permit and isolation register", "PPE: face shield, chemical clothing and breathing protection as the contents require"], "Permit holder"]] },
  { when: x => /\bpig(ging)?\b|\bhot tap|\btie[- ]?in\b/.test(x), has: /pig|hot tap|live line|trapped|stored pressure/,
    cat: "Energy - stored pressure", rows: [
    ["Pressurised line or trap during pigging, tie-in or hot tap", "Sudden release of pressure, product or the pig at an opening", ["Fatal injury", "Fire or explosion", "Environmental release"], 3, 5, 2, 5,
      ["Engineering: rated equipment with interlocks; pressure proven zero before opening", "Administrative: approved procedure and permit; nobody in line with the door or connection"], "Operations supervisor"]] },
  { when: x => /\bfumigat|pest control/.test(x), has: /pesticide|fumiga|toxic/,
    cat: "Health - hazardous substances", rows: [
    ["Pesticide or fumigant", "Inhalation or skin contact by the applicator or occupants who return early", ["Poisoning", "Skin and eye injury"], 3, 4, 1, 4,
      ["Administrative: licensed applicator, area sealed, signed and re-entry time enforced", "PPE: respirator and protective clothing stated on the label"], "Licensed applicator"]] },
  { when: x => /\brefrigerant\b|\bre-?gas/.test(x), has: /refrigerant|frost|cold burn/,
    cat: "Chemical - refrigerant", rows: [
    ["Refrigerant under pressure", "Liquid release on skin or gas collecting at low level", ["Frost burns", "Asphyxiation"], 3, 4, 2, 3,
      ["Engineering: rated hoses and recovery unit; ventilation and no flames nearby", "PPE: cold-resistant gloves and eye protection"], "Certified technician"]] },
  { when: x => /\bjack(ing)? up\b|change (the )?(tyre|tire|wheel)/.test(x), has: /jack|vehicle (falls|drops)|chock/,
    cat: "Mechanical - raised vehicle", rows: [
    ["Vehicle or load raised on a jack", "Jack slips or vehicle rolls onto a person", ["Fatal crush injury", "Fractures"], 3, 5, 2, 4,
      ["Engineering: firm level ground, wheels chocked, rated jack and axle stands", "Administrative: never go under a load held only by a jack"], "Supervisor"]] },
  { when: x => /\bhand ?(over|back)\b|^(clear|clean) up\b|\b(remove|clear) (the )?(rubbish|waste|debris)\b|\bdemobili/.test(x), has: /hand.?back|left behind|work area is returned/,
    cat: "Human factors - close-out and hand-back", rows: [
    ["Area and plant handed back with work, isolations or guards in an unclear state", "Others start or use the plant believing it is complete and safe", ["Injury on restart", "Release of product", "Property damage"], 2, 4, 1, 4,
      ["Administrative: joint walk-down, isolations removed in the agreed order, permit closed and the condition recorded"], "Permit holder"],
    ["Waste, offcuts and tools left after the work", "Slip, trip, cut or fire from materials left behind", ["Slip, trip or fall", "Cuts", "Fire"], 3, 2, 2, 2,
      ["Administrative: housekeeping as the work goes; waste segregated and removed, area checked before leaving", "PPE: cut-resistant gloves"], "Supervisor"]] },
  { when: x => /\bpurg\w*\b|\binert(ing)?\b|nitrogen/.test(x), has: /nitrogen|asphyxia|oxygen/,
    cat: "Health - asphyxiation", rows: [
    ["Nitrogen or other inert gas released or collecting", "Oxygen is pushed out of a vent area or enclosed space without any warning smell", ["Fatal asphyxiation"], 3, 5, 2, 5,
      ["Engineering: vent to a safe open place; fixed or personal oxygen monitors", "Administrative: vent point and nearby spaces barriered and signed; permit states the purge boundary"], "Permit holder"]] },
  { when: x => /\bprun(e|ing)\b|\bfell(ing)?\b.{0,20}tree|\btrees?\b.{0,20}(cut|trim|prune)/.test(x), has: /tree|branch|chainsaw/,
    cat: "Physical - tree work", rows: [
    ["Falling branches, chainsaw and overhead lines during tree work", "Struck by a branch, cut by the saw or contact with a power line", ["Fatal injury", "Severe cuts", "Electrocution"], 4, 5, 2, 4,
      ["Administrative: drop zone barriered; distance from power lines confirmed or lines isolated", "PPE: chainsaw protective clothing, helmet with face shield and hearing protection"], "Competent tree worker"]] },
  { when: x => /\basphalt|bitumen (surfac|pav|lay)/.test(x), has: /asphalt|bitumen|hot (material|mix)/,
    cat: "Physical - hot material", rows: [
    ["Hot asphalt or bitumen and paving machines", "Contact with hot material, fumes, or a person struck by the paver or roller", ["Severe burns", "Crush injury", "Respiratory irritation"], 3, 4, 2, 3,
      ["Administrative: walkways separated from plant; signaller for reversing vehicles", "PPE: heat-resistant gloves and boots, long sleeves and high-visibility clothing"], "Supervisor"]] },
  { when: x => /\b(drill\w*|core drill\w*|chas(e|ing))\b.{0,30}\b(hole|wall|floor|slab|concrete|ceiling)/.test(x), has: /hidden|buried|service|drill/,
    cat: "Energy - hidden services", rows: [
    ["Cables or pipes hidden in the wall, floor or ceiling", "Drill strikes a live cable or a pressurised pipe", ["Electrocution", "Release of gas or water"], 3, 5, 2, 4,
      ["Administrative: drawings checked and the point scanned and marked before drilling", "Engineering: isolate nearby services where possible; use a residual current device"], "Supervisor"]] }
];
function operationRows(master, work, rows) {
  // Steps of the reviewed template already carry their hazards; only the client's own steps are read.
  const out = [], own = new Set([...(master?.steps || []), ...(master?.step_lists || []).flat()].map(s => typeof s === "object" ? s.step : s));
  for (const step of work.filter(s => !own.has(s))) for (const o of STEP_OPERATIONS) {
    const said = english(step).toLowerCase();
    // Paperwork and planning steps do not expose anyone to the work itself.
    if (/^(plan|review|record|report|sign|attend|brief)\b/.test(said) || !o.when(said)) continue;
    if (rows.some(r => r.work_step === step && o.has.test((r.hazard_category + " " + r.hazard_source + " " + r.exposure_mechanism).toLowerCase()))) continue;
    for (const [src, mech, cons, L, S, rL, rS, ctl, owner] of o.rows) out.push({ work_step: step, hazard_category: o.cat, hazard_source: src, exposure_mechanism: mech, persons_exposed: ["Work crew", "Persons nearby"], potential_consequences: cons, existing_controls: ["Site safe system of work and permit arrangements (to be confirmed on site)"], initial_likelihood: L, initial_severity: S, residual_likelihood: rL, residual_severity: rS, initial_risk: "PENDING", additional_controls: ctl, control_owner: owner, action_due: "Before work starts (hold point)", verification: "Supervisor check and permit sign-off", residual_risk: "PENDING" });
  }
  return out;
}
// A step typed by the client can receive copies of the hazards of its neighbours, picked only by its place in the job.
// Where the step has hazards of its own operation, a copy that says nothing about the step is taken out.
export function tidyRows(master, stepList, rows) {
  const known = new Set([...(master?.steps || []), ...(master?.step_lists || []).flat()].map(s => typeof s === "object" ? s.step : s));
  // "Hand over", "clear up", "base": words that would tie any hazard to the step.
  const words = new Map(stepList.map(s => [s, stem(english(s).replace(/\b(hand|over|up|clear|base|work|new|start)\b/gi, " "))]));
  const fits = (r, s) => { const t = stem([r.hazard_category, r.hazard_source, r.exposure_mechanism].join(" ")); let k = 0; for (const w of words.get(s) || []) if (t.has(w)) k++; return k; };
  for (const step of stepList) {
    if (known.has(step)) continue;
    const said = english(step).toLowerCase(), specific = new Set(STEP_OPERATIONS.filter(o => o.when(said)).map(o => o.cat));
    if (!specific.size) continue;
    for (let i = rows.length - 1; i >= 0; i--) {
      const r = rows[i]; if (r.work_step !== step || specific.has(r.hazard_category) || fits(r, step) > 0) continue;
      const elsewhere = rows.some(x => x !== r && x.work_step !== step && x.hazard_source === r.hazard_source);
      if (rows.filter(x => x.work_step === step).length <= 2) {
        // Too few to lose one: the general handling row takes its place.
        if (rows.some(x => x.work_step === step && x.hazard_source === HANDLING.source)) continue;
        rows.splice(i + 1, 0, assembleStep({ steps: [step], hazards: [{ ...HANDLING, work_step: step }] }, step, [step], 0).find(x => x.hazard_source === HANDLING.source));
      }
      // A copy is dropped. The only row of a hazard is never lost: it moves to the step that its words belong to.
      if (elsewhere) rows.splice(i, 1);
      else { const best = stepList.map(s => [fits(r, s), s]).filter(o => o[1] !== step && o[0] > 0).sort((a, b) => b[0] - a[0])[0] || stepList.map((s, j) => [j, s]).filter(o => o[1] !== step && !STEP_OPERATIONS.some(x => x.when(english(o[1]).toLowerCase()))).sort((a, b) => Math.abs(a[0] - stepList.indexOf(step)) - Math.abs(b[0] - stepList.indexOf(step)))[0]; if (best) r.work_step = best[1]; }
    }
  }
  return rows;
}
export function conditionRows(m, intake, stepList, rows) {
  const out = [], cond = String(intake.conditions || "").toLowerCase();
  const work = workSteps(m, stepList);
  out.push(...operationRows(m, work, rows));
  const fallbackStep = () => work.find(s => /break|open|install|execute|carry|remove|replace/i.test(english(s))) || work[Math.floor(work.length / 2)] || work[0];
  // Put each condition hazard on the step it most plausibly belongs to (by words in the step text).
  const STEP_HINT = { "Physical - work at height": /height|scaffold|roof|ladder|erect|dismantl|strip|install|cladding/, "Health - confined space": /confined|enter|entry|tank|vessel|clean/, "Fire and explosion - ignition source": /weld|cut|burn|hot|grind|flame|torch/, "Energy - electrical": /electric|isolat|energi|connect|test|cable|wiring/, "Physical - lifting operations": /lift|crane|hoist|rig|position|erect|install|dismantl/, "Chemical - hazardous substances": /clean|paint|coat|wash|chemical|solvent|dispos|treat|blast/, "Health - noise": /cut|break|grind|drill|strip|dismantl|demoli|blast|machin|hammer/, "Physical - vehicles and mobile plant": /access|deliver|transport|load|mobilis|exclusion|traffic|haul|remove|site/, "Environmental - weather": /outdoor|roof|height|lift|erect|excavat/, "Physical - poor visibility": /night|access|set up|mobilis/, "Ergonomic - manual handling": /handl|carry|load|install|strip|remove|assembl|fit/, "Health - thermal stress": /outdoor|roof|weld|blast|erect|strip/, "Physical - limited access or escape": /access|enter|entry|confined|tank|vessel/ };
  const pickStep = (cat) => { const re = STEP_HINT[cat]; return (re && work.find(st => re.test(english(st).toLowerCase()))) || fallbackStep(); };
  for (const c of COND) {
    if (!has(cond, c.re)) continue;
    if ([...rows, ...out].some(r => c.key.test((r.hazard_category + " " + r.hazard_source + " " + r.exposure_mechanism).toLowerCase()))) continue;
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
