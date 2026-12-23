// The base risk library was once topped up with general controls. Here every general control has to fit the hazard it stands under.
// A rule: [the general control, what the hazard text must mention]. Controls written for the hazard itself are never touched.
const PRESSURE = /pressuri[sz]|\bpressure (?!to\b)|trapped|hydro(test|static)|leak|burst|steam|valve|flange|joint|\bline\b|pipe|hose|cylinder|purge|pig(ging)?\b|isolation|stored energy|product|well\b/i, HOT = /weld|hot work|torch|\bcut(ting)?\b|grind|spark|flame|braz|solder|burn/i, FLAM = /flammab|vapour|explo|ignit|hydrocarbon|\bgas\b|fuel|solvent|petrol|diesel|spark|weld|hot work|torch|static/i,
  ELEC = /electric|shock|live|voltage|cable|energi[sz]|circuit|power|battery|arc|wiring|\bDC\b|capacitor/i, CHEM = /chemical|solvent|paint|coating|acid|caustic|clean|dust|silica|fume|toxic|adhesive|resin|cement|vapour|pesticide|chlorine|asbestos|substance|hydrocarbon|oil|biocide|refrigerant|lead\b/i,
  LIFT = /\blift|crane|sling|hoist|rigging|suspended|hook|swing|jib|load (drop|fall|swing|shift)|dropped load/i, HEIGHT = /height|\bfall(s|ing)? (from|through|into|of person)|fall$|edge|roof|ladder|scaffold|platform|MEWP|harness|opening|fragile/i, MACH = /rotat|machine|entangl|blade|saw|drill|grind|guard|nip|conveyor|auger|chipper|moving part|jam|cutter|tool/i,
  STRUCT = /collaps|structur|unstable|stability|prop|brac|formwork|falsework|demoli|dismantl|support|erect|wall|frame|scaffold/i, HEAT = /heat|hot |temperature|steam|scald|burn|thermal|cool|molten/i, SPILL = /spill|leak|pollut|discharge|drain|waste|run-?off|environment|contamin|oil|fuel|release|overflow/i, VEH = /vehicle|traffic|truck|plant|forklift|revers|pedestrian|driv|excavator|delivery|collision|trailer|tanker|road/i, DIG = /excavat|trench|dig|buried|underground|ground|spoil|service/i, WEATHER = /weather|wind|rain|storm|dark|night|visib|light|glare|\bice\b|cold|heat|sun|lightning/i, MANUAL = /manual|ergonom|strain|posture|heavy|repetit|awkward|carry|handling|back\b/i, AIR = /confined|atmosphere|oxygen|asphyx|entry|vessel|tank|chamber|manhole|inert|toxic|gas/i;
export const FIT = [
  [/^Elimination: depressurise, drain and vent; prove zero|^Engineering: positive isolation \(blind, spade|^Administrative: written test or isolation procedure|^PPE: face shield, gloves and long sleeves when working near joints/, PRESSURE],
  [/^Engineering: certified gauges, relief valves and hoses|^Administrative: increase pressure in stages|^Administrative: exclusion zone with barriers during pressurisation/, /pressure[- ]?test|leak test|hydro(test|static)|pneumatic|under test|pressuris(e|ing|ation)|test pressure|over-?pressur|high[- ]pressure|gauge/i],
  [/^Elimination: use cold methods|^Engineering: fire blankets and screens|^PPE: flame-retardant coveralls, welding gloves/, HOT],
  [/^Administrative: hot work permit with a gas test|^Administrative: trained fire watch stays|^Administrative: clear combustibles from the area/, /weld|hot work|torch|\bcutting|grind|spark|flame|ignit/i],
  [/^Engineering: fixed or portable gas detection with alarm/, FLAM],
  [/^Administrative: suitable extinguishers within reach/, /fire|flammab|ignit|burn|explo|weld|hot work/i],
  [/^Elimination: remove the substance from the task|^Substitution: choose a less hazardous product|^PPE: gloves, goggles and respiratory protection as specified|^Administrative: safety data sheet available|^Administrative: limit the time and number of people exposed|^Administrative: emergency eyewash|^Engineering: closed transfer/, CHEM],
  [/^Engineering: local exhaust ventilation, enclosure or water suppression/, /dust|fume|vapour|silica|solvent|paint|chemical|spray|smoke|gas|benzene|H2S/i],
  [/^Elimination: avoid the release: use closed|^Engineering: bunds, drip trays|^Administrative: spill response|^Administrative: inspect for leaks|^Administrative: refuel and handle|^Administrative: segregate waste/, SPILL],
  [/^Elimination: isolate, lock off and prove dead|^Substitution: use low-voltage|^Engineering: RCD protection|^Engineering: covers, barriers and insulating mats|^Administrative: (permit to work and a written isolation|only competent, authorised electricians|test the voltage detector)|^PPE: insulated gloves and tools/, ELEC],
  [/^Elimination: avoid the lift|^Engineering: certified lifting gear|^Administrative: (written lift plan|exclusion zone under the load|pre-use inspection of crane|stop the lift)|^PPE: safety helmet, gloves and high-visibility clothing for the lifting/, LIFT],
  [/^Engineering: level, compacted ground with outriggers/, /crane|outrigger|soft ground|overturn|unstable ground|lifting equipment|set-?up/i],
  [/^Elimination: do the task at ground level|^Engineering: (collective protection first|use a stable, inspected access)|^Administrative: (permit to work at height with|inspect access equipment|workers trained and fit to work at height)|^PPE: full-body harness with energy/, HEIGHT],
  [/^Administrative: keep tools and materials tethered|^Engineering: toe boards, debris/, /height|drop|fall|above|below|scaffold|roof|platform|overhead/i],
  [/^Elimination: isolate and lock off the machine|^Engineering: (fixed guards and interlocks|use the right tool)|^Administrative: (only trained and authorised people operate|keep bystanders out)|^PPE: eye and face protection, cut-resistant/, MACH],
  [/^Elimination: design the sequence so the structure|^Engineering: (temporary propping|mechanical or remote methods so)|^Administrative: (engineer-approved method|competent person inspects stability|exclusion zone sized|monitor movement and cracks)|^PPE: safety helmet and high-visibility clothing for everyone near the structure/, STRUCT],
  [/^Elimination: allow equipment, surfaces|^Engineering: insulation, guards or screens on hot|^Administrative: (measure temperature|work-rest cycles)|^PPE: heat-resistant gloves, insulated/, HEAT],
  [/^Administrative: buddy system and supervisor checks/, /heat|cold|sun|weather|temperature|fatigue|welfare/i],
  [/^Engineering: portable lighting of work|^Administrative: (agree weather limits|check the forecast|keep walking surfaces clear)|^PPE: clothing and footwear suited to the weather/, WEATHER],
  [/^Elimination: separate people from vehicles|^Engineering: physical barriers, marked walkways, mirrors|^Administrative: (traffic management plan with|trained and authorised operators|banksman for reversing|keep loads within limits)|^PPE: high-visibility clothing for everyone near moving/, VEH],
  [/^Elimination: design the work so people do not enter unsupported|^Engineering: (shoring, trench boxes|keep spoil, plant)|^Administrative: (competent person inspects supports|locate buried services|safe access and exit: ladder|stop work and clear the excavation)|^PPE: safety helmet and high-visibility clothing for everyone in or beside the excavation/, DIG],
  [/^Elimination: avoid manual handling|^Substitution: reduce load size|^Engineering: adjustable work surfaces|^Administrative: (team lift for loads|rotate tasks and schedule|train the crew in safe lifting)|^PPE: gloves with good grip/, MANUAL],
  [/^Elimination: avoid entry: clean|^Engineering: (positive isolation \(blinds or spades\) of all|forced ventilation and continuous)|^Administrative: (confined space entry permit|trained standby person outside|rescue plan tested)|^PPE: breathing apparatus or escape set where the atm/, AIR],
  [/^Elimination: remove the trip hazard|^Engineering: adequate lighting and non-slip|^Administrative: (daily housekeeping|clearly marked access)|^PPE: safety boots with non-slip/, /slip|trip|housekeep|walk|access|floor|uneven|wet|clutter|hose|cable|surface/i],
  [/^Elimination: use non-radiographic|^Engineering: collimators/, /radiat|radiograph|source|dose|exposure/i]
];
// General sentences that say nothing about the hazard: once in a register is enough.
const ONCE = /^Administrative: (supervisor verifies the controls on site|first aid, rescue and communication arrangements|brief the crew on this hazard|stop work and report to the supervisor if|supervisor stays at the work area|verify competence and authorisation|plan shifts and breaks|clear communication: agreed|written method statement and risk assessment|management of change|hold point: work does not proceed)/;
export function fitControls(master) {
  if (!Array.isArray(master?.hazards)) return master;
  const seen = new Set(), log = { misfit: 0, repeated: 0 };
  const hazards = master.hazards.map(h => {
    const text = [String(h.category).replace(/^[^-]*-\s*/, ""), h.source, h.mechanism].join(" . "), controls = h.controls || [];
    const bad = new Map(controls.map(c => [c, FIT.some(([re, need]) => re.test(c) && !need.test(text)) ? 2 : ONCE.test(c) && seen.has(ONCE.exec(c)[1]) ? 1 : 0]));
    let keep = controls.filter(c => !bad.get(c));
    // Three controls stay at least: a repeated sentence is better than a wrong one.
    if (keep.length < 3) { const back = controls.filter(c => bad.get(c) === 1).slice(0, 3 - keep.length); keep = controls.filter(c => !bad.get(c) || back.includes(c)); }
    if (!keep.length) keep = controls;
    for (const c of keep) if (ONCE.test(c)) seen.add(ONCE.exec(c)[1]);
    for (const c of controls) if (!keep.includes(c)) bad.get(c) === 2 ? log.misfit++ : log.repeated++;
    return { ...h, controls: keep };
  });
  return { ...master, hazards, fit: log };
}
