// Typical events: what an investigator should verify, and the actions that usually answer them.
// Nothing here is stated as fact. Every cause is marked "to be verified".
// words, immediate causes, [action, control level]
const EVENTS = [
  ["(object|board|tool|bolt|material|load|item|brick|pipe)s? (fell|dropped|fall)|dropped object|fell from (the )?(scaffold|roof|height|platform|crane)",
    ["Items at height not secured, tethered or contained", "Toe boards, brick guards or debris netting missing or incomplete", "Area below not barriered while work was going on above"],
    [["Fit toe boards, brick guards or netting and tether tools used at height", "Engineering"], ["Barrier the drop zone below before work at height starts and keep people out", "Engineering"], ["Add securing of loose items to the daily scaffold and housekeeping inspection", "Administrative"]]],
  ["(fell|fall) (from|off|through|into)|fall from height",
    ["Edge or opening not protected", "Access equipment unsuitable, incomplete or not inspected", "Fall protection not anchored or not used"],
    [["Fit fixed edge protection and cover openings before the work resumes", "Engineering"], ["Provide a suitable working platform in place of the access that was used", "Substitution"], ["Inspect and tag access equipment and brief the work at height rescue plan", "Administrative"]]],
  ["slip|trip|stumbl",
    ["Surface wet, uneven or obstructed", "Cables, hoses or materials left in the walkway", "Lighting not sufficient to see the hazard"],
    [["Repair or clean the surface and reroute cables and hoses off walkways", "Engineering"], ["Improve lighting on access routes", "Engineering"], ["Set walkway housekeeping checks with a named owner", "Administrative"]]],
  ["electric|shock|arc flash|live cable",
    ["Circuit not isolated or isolation not proven", "Damaged cable, tool or enclosure", "Live parts accessible without a barrier"],
    [["Isolate, lock off and prove dead before any further work", "Engineering"], ["Remove damaged equipment and fit residual-current protection", "Engineering"], ["Audit electrical isolation and temporary supply inspection records", "Administrative"]]],
  ["vehicle|truck|forklift|car|revers|excavator|collision",
    ["People and vehicles not separated", "Driver view obstructed and no signaller", "Speed, route or parking rules not followed"],
    [["Separate pedestrian and vehicle routes with physical barriers", "Engineering"], ["Fit and check reversing camera and alarm; use a signaller where view is blocked", "Engineering"], ["Revise the traffic management plan and brief all drivers", "Administrative"]]],
  ["cut|lacerat|caught|crush|pinch|amputat|finger|hand",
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

export const eventFor = text => WORDS.find(x => x.re.test(String(text || ""))) || null;
