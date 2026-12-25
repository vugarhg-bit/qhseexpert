// Typical events: what an investigator should verify, and the actions that usually answer them.
// Nothing here is stated as fact. Every cause is marked "to be verified".
// words, immediate causes, [action, control level]
const EVENTS = [
  ["inject(ed|ion) (of )?(oil|fluid)|hydraulic (oil )?inject|pinhole",
    ["Hose, coupling or seal damaged or not rated for the pressure", "Leak searched for by hand or work done on a pressurised line", "Injury not recognised as needing urgent surgery"],
    [["Depressurise and prove zero pressure before any work on hydraulic lines", "Engineering"], ["Replace damaged hoses, fit rated couplings and hose guards", "Engineering"], ["Brief that any suspected injection goes to hospital at once, with the fluid data sheet", "Administrative"]]],
  ["(excavation|trench|pit) (side |wall )?(collaps|cave|slid)|cave-?in|buried (by|under) (soil|earth)",
    ["Excavation sides not supported or battered", "Soil changed by water, vibration or loads near the edge", "Excavation not inspected before the shift or after the change"],
    [["Provide trench support or battering before anyone enters again", "Engineering"], ["Keep spoil, plant and materials back from the edge with stop barriers", "Engineering"], ["Have a competent person inspect and record at the start of each shift and after rain or damage", "Administrative"]]],
  ["faint|unconscious|collapsed in|asphyxi|gas (exposure|inhal)|h2s|confined space",
    ["Atmosphere not tested or not monitored continuously", "Source of gas not positively isolated", "Entry without permit, attendant or rescue arrangement"],
    [["Isolate every connection positively before entry", "Engineering"], ["Ventilate and use continuous personal and area gas monitors with alarms", "Engineering"], ["Enforce the entry permit with a trained attendant and a practised rescue plan", "Administrative"]]],
  ["heat (stroke|stress|exhaust)|dehydrat|sunstroke",
    ["Heavy work in high temperature without planned breaks", "Water, shade or cooled rest area not available at the work point", "Early symptoms not recognised, new worker not acclimatised"],
    [["Provide shade, cooling and drinking water at the work point", "Engineering"], ["Move heavy work out of the hottest hours and set work-rest cycles", "Administrative"], ["Train supervisors and crew to recognise heat illness and act at once", "Administrative"]]],
  ["burn(t|ed|s)?\\b|scald|hot (surface|water|oil|steam|bitumen)",
    ["Hot surface or fluid not insulated, guarded or isolated", "Line or vessel opened before it was cooled and drained", "Protective clothing not suited to the temperature"],
    [["Isolate, drain and let the item cool before work, and prove it", "Engineering"], ["Insulate or guard hot surfaces and fit splash shields", "Engineering"], ["Specify heat-resistant clothing and face protection for the task", "PPE"]]],
  ["burst|rupture|blew (off|out)|pressure (release|test)|hose whip",
    ["Pressure not released or isolation not proven", "Component, connector or hose below the required rating or damaged", "People inside the exposed zone while under pressure"],
    [["Fit correctly set relief devices, rated components and hose restraints", "Engineering"], ["Barrier the zone while the system is pressurised", "Engineering"], ["Work to a written procedure that proves zero pressure before loosening any joint", "Administrative"]]],
  ["dust|fume|inhal|breath|vapou?r|solvent",
    ["Dust or fume released without extraction or suppression", "Respiratory protection not selected or not face-fitted for the substance", "Exposure not assessed for this task"],
    [["Substitute the material or use a method that releases less", "Substitution"], ["Fit local extraction or water suppression and check that it works", "Engineering"], ["Assess exposure, face-fit respirators and arrange health surveillance", "Administrative"]]],
  ["drown|fell into (the )?(water|sea|river|tank)|man overboard",
    ["Edge over water not guarded", "Buoyancy aid not worn or not provided", "Rescue equipment or boat not ready"],
    [["Fit guardrails or nets at edges over water", "Engineering"], ["Keep rescue equipment or a boat ready while work is going on", "Engineering"], ["Require buoyancy aids and practise the recovery drill", "PPE"]]],
  ["back (pain|injur|strain)|strain(ed)?\\b|sprain|while (lifting|carrying) (by hand|a )|manual handling",
    ["Load too heavy or awkward for the way it was moved", "No mechanical aid available or used", "Task repeated or rushed without breaks"],
    [["Remove the need to carry by delivering to the point of use", "Elimination"], ["Provide trolleys, hoists or vacuum lifters for the load", "Engineering"], ["Assess the handling task and set two-person lifts and rotation", "Administrative"]]],
  ["(object|board|tool|bolt|material|load|item|brick|pipe)s? (fell|dropped|fall)|dropped object|(?<!\\b(worker|man|woman|person|operator|employee|technician|welder|painter|scaffolder|fitter|he|she|they) )fell from (the )?(scaffold|roof|height|platform|crane)",
    ["Items at height not secured, tethered or contained", "Toe boards, brick guards or debris netting missing or incomplete", "Area below not barriered while work was going on above"],
    [["Fit toe boards, brick guards or netting and tether tools used at height", "Engineering"], ["Barrier the drop zone below before work at height starts and keep people out", "Engineering"], ["Add securing of loose items to the daily scaffold and housekeeping inspection", "Administrative"]]],
  ["(fell|fall) (from|off|through|into)|fall from height",
    ["Edge or opening not protected", "Access equipment unsuitable, incomplete or not inspected", "Fall protection not anchored or not used"],
    [["Fit fixed edge protection and cover openings before the work resumes", "Engineering"], ["Provide a suitable working platform in place of the access that was used", "Substitution"], ["Inspect and tag access equipment and brief the work at height rescue plan", "Administrative"]]],
  ["slip|trip|stumbl",
    ["Surface wet, uneven or obstructed", "Cables, hoses or materials left in the walkway", "Lighting not sufficient to see the hazard"],
    [["Repair or clean the surface and reroute cables and hoses off walkways", "Engineering"], ["Improve lighting on access routes", "Engineering"], ["Set walkway housekeeping checks with a named owner", "Administrative"]]],
  ["electric|shock(?! absorb)|arc flash|live cable",
    ["Circuit not isolated or isolation not proven", "Damaged cable, tool or enclosure", "Live parts accessible without a barrier"],
    [["Isolate, lock off and prove dead before any further work", "Engineering"], ["Remove damaged equipment and fit residual-current protection", "Engineering"], ["Audit electrical isolation and temporary supply inspection records", "Administrative"]]],
  ["vehicle|truck|forklift|cars?\\b|revers|excavator|collision",
    ["People and vehicles not separated", "Driver view obstructed and no signaller", "Speed, route or parking rules not followed"],
    [["Separate pedestrian and vehicle routes with physical barriers", "Engineering"], ["Fit and check reversing camera and alarm; use a signaller where view is blocked", "Engineering"], ["Revise the traffic management plan and brief all drivers", "Administrative"]]],
  ["cut|lacerat|caught|crush|pinch|amputat|finger|hands?\\b",
    ["Guard missing, removed or not effective", "Hands placed in the line of fire", "Tool or method not suited to the task"],
    [["Restore or fit guards and lock off before hands go near moving parts", "Engineering"], ["Provide a tool that keeps hands out of the line of fire", "Substitution"], ["Brief hand positions in the task risk assessment and check them on site", "Administrative"]]],
  ["crane|sling|lift(ing)?\\b|rigging|swung",
    ["Lift not planned for the actual load and position", "Lifting gear unsuitable or not inspected", "People inside the load path"],
    [["Barrier the load path and use tag lines", "Engineering"], ["Inspect and certify lifting gear and quarantine damaged items", "Engineering"], ["Require an approved lift plan with a named appointed person", "Administrative"]]],
  ["fire|smoke|explo|ignit",
    ["Combustible material near an ignition source", "Hot work without effective permit control or fire watch", "Gas or vapour not tested or controlled"],
    [["Remove or blank off combustibles and contain sparks", "Elimination"], ["Keep gas detection and suitable extinguishers at the point of work", "Engineering"], ["Audit hot work permits and fire watch attendance", "Administrative"]]],
  ["spill|leak|release|chemical|oil",
    ["Containment missing or failed", "Connection, hose or container not inspected", "Transfer not attended"],
    [["Provide secondary containment and spill kits at the transfer point", "Engineering"], ["Inspect and replace hoses, couplings and containers on a set interval", "Engineering"], ["Keep transfers attended and update the spill response drill", "Administrative"]]]
];
const WORDS = EVENTS.map(([words, causes, actions]) => ({ re: new RegExp("\\b(?:" + words + ")", "i"), causes, actions }));

// Russian and Azerbaijani words of an event, added as the English words the table above reads.
const SAID = [
  [/(?<!\p{L})(пар(ов|ами|ы)(?!\p{L})|растворител|пыл[ьи])|buxar|həlledici|(?<!\p{L})toz/u, "fume"],
  [/сознани|удушь|задохнул|huşunu|boğul/u, "unconscious"],
  [/(упал|сорвал)\p{L}* (с|со) |падени\p{L}* с высот|(dan|dən) yıxıl|hündürlükdən/u, "fall from height"],
  [/пожар|загорел|возгоран|yanğın|alışdı/u, "fire"], [/ожог|обжег|yanıq/u, "burn"],
  [/удар\p{L}* током|электротравм|cərəyan vur|elektrik vur/u, "electric shock"],
  [/поскольз|споткнул|sürüşdü|büdrə/u, "slip"], [/разлив|утечк|sızma|dağıldı/u, "spill"],
  [/машин|грузовик|погрузчик|самосвал|avtomobil|yük maşın|yükləyici/u, "vehicle"], [/(?<!\p{L})кран|строп|kran|sapan/u, "crane"]
];
export const eventFor = text => {
  const t = String(text || ""), low = t.replace(/İ/g, "i").toLowerCase().replace(/ё/g, "е");
  const all = t + " " + SAID.filter(([re]) => re.test(low)).map(x => x[1]).join(" ");
  return WORDS.find(x => x.re.test(all)) || null;
};
