// Risk assessments: hazards that can kill and their main controls stay in the register, whoever wrote it.
// The reviewed library says which fatal hazards belong to the work; the list below says which controls no register may miss.
// lockRegister adds what is missing, replaces a weakened control and keeps the reviewed severity; it never removes a hazard.
import { covers, stems } from "./work-state.js";
import { FAMILY_MAP } from "./ra-lock-map.js";
import { english, isAdminStep } from "./step-words.js";
const str = v => typeof v === "string" ? v.trim() : "", list = v => Array.isArray(v) ? v : [];
const E = "Engineering: ", A = "Administrative: ", X = "Elimination: ", P = "PPE: ";
// [id, hazard text, [[what counts as this control, the control to add]]]. The first family that fits is used, special cases stand first.
export const FAMILIES = [
  ["hot_tap", /hot tap|tapping machine|burn-?through|live (hydrocarbon |pressuris\w+ |gas )?(line|pipeline)\b/i, [
    [/wall thickness|ultrasonic|\bUT\b/i, E + "measure the wall thickness and check for laminations at the weld and cut position before welding on the live line"],
    [/(pressure|leak)[- ]test/i, E + "pressure-test the fitting and the valve before the cut starts"],
    [/(pressure|flow)\b.{0,60}\b(limit|range|agreed|stable|maintain|confirm|within|procedure|monitor)/i, A + "keep line pressure and flow inside the range in the approved procedure, with direct contact to the control room"]]],
  ["battery", /battery|\bcells?\b.{0,30}(overheat|damag)|thermal runaway|\bDC (energy|side|string)|photovoltaic|\bPV\b|solar (string|panel|module)/i, [
    [/insulat|cover|shroud/i, E + "cover live terminals and use insulated tools, because the source cannot be switched off"],
    [/isolat|disconnect|open the (string|circuit|breaker)|switch off/i, E + "open the disconnectors and split the string or bank into sections before work"]]],
  ["radiation", /radiograph|radiation (source|exposure|area)|radioactive|gamma|isotope|source (stuck|not retract|does not|handled|left|return)|dose /i, [
    [/(barrier|controlled area|boundary|exclusion)/i, E + "barriers and warning signals at the controlled-area boundary, with the dose rate measured at the boundary during exposure"],
    [/survey meter|dose ?rate|dosimeter|monitor/i, A + "check with a survey meter after every exposure that the source is back in its shield"]]],
  ["asbestos", /asbestos/i, [
    [/survey|sampl|identif|laborator|analys/i, A + "asbestos survey or laboratory result before the material is disturbed"],
    [/enclos|wet|negative pressure|not disturb|licen[sc]ed|leave (it )?in place/i, E + "wet the material and work inside an enclosure under negative pressure; licensed contractor where the law requires it"],
    [/P3|FFP3|respirat|RPE/i, P + "fit-tested respirator with P3 filters and disposable coveralls"]]],
  ["diving", /\bdiv(er|ing|ers)\b|umbilical/i, [
    [/isolat|lock|intake|propeller/i, E + "stop, isolate and lock pumps, intakes, gates and propellers near the dive site before the diver enters the water"],
    [/standby diver/i, A + "standby diver dressed and ready at the dive station during the whole dive"],
    [/reserve|bail-?out|emergency (air|gas|breathing)|secondary/i, E + "independent reserve breathing gas for the diver, tested before each dive"]]],
  ["inert_entry", /(inert|nitrogen|catalyst).{0,60}(entry|enter|entrant|inside)|(entry|enter|entrant).{0,60}(inert|under nitrogen)/i, [
    [/supplied.air|breathing (air|apparatus)|independent air|air (supply|source|line)/i, E + "supplied breathing air with independent back-up sources for every person who enters the inert space"],
    [/rescue/i, A + "rescue team with breathing apparatus ready at the entry point; nobody enters to help without it"],
    [/oxygen (monitor|meter|alarm|read)|gas (monitor|detect|test|analys)|(measure|monitor|test).{0,30}(oxygen|atmosphere|gas)/i, E + "continuous gas monitoring inside and oxygen monitoring at the entry point"]]],
  ["well", /blowout|well control|\bkick\b|formation (gas|fluid|pressure)|(well|annulus).{0,40}(pressure|flow|influx|barrier)|gas (flow|migration)/i, [
    [/barrier|blowout preventer|\bBOP\b|lubricator|hydrostatic|overbalance|kill/i, E + "two independent well barriers in place and pressure-tested before the well is opened"],
    [/shut[- ]?in|well control (drill|action|plan|procedure|certif|trained)|flow check|monitor|watch/i, A + "continuous watch for flow, with the shut-in drill practised by the crew on shift"]]],
  ["boiler", /flame failure|low water|furnace explosion|burner|unburn/i, [
    [/pre-?purge|purge|ventilat/i, E + "full air purge of the furnace before every ignition attempt"],
    [/(trip|interlock|flame (detect|safeguard|failure)|low[- ]water|safety valve)/i, E + "low-water, flame-failure and overpressure trips proved before normal firing"]]],
  ["lone", /(alone|lone work|unnoticed|nobody to help|no one to help|no help)/i, [
    [/second person|not (be )?(done|carried out|allowed) alone|buddy|two[- ]person|accompan|prohibit|attendant/i, X + "tasks that can kill are not done alone; a second person stays in sight"],
    [/check-?in|call|radio|alarm|device|monitor/i, A + "fixed check-in times with an agreed action when a call is missed"]]],
  ["overhead", /overhead (power |electric(al)? )?(line|cable|service)|power lines?|near live lines|lines within reach/i, [
    [/isolat|switch(ed)? off|divert|dead|clearance|distance|exclusion/i, X + "have the line switched off by its owner, or keep the clearance that the owner confirms in writing for the voltage"],
    [/goal ?post|height (limit|restrict|gauge)|barrier|spotter|slew limit|proximity|banksman|signaller|dedicated/i, A + "barriers or height limiters at the line and one dedicated spotter while plant moves near it"]]],
  ["buried", /buried|underground (service|util|cable|and)|embedded|hidden (cable|service|pipe)|(strike|strikes|contact|hit|meets|drill\w*)\b.{0,40}\b(service|utilit|(live |hidden )?cable|gas pipe)|services? (not located|in the)/i, [
    [/(drawing|plan|record|permit|survey).{0,80}|scan|locat|detect|CAT\b/i, A + "current service drawings checked and the line scanned with a detector before any digging, drilling or driving"],
    [/hand[- ]?(dig|dug|excavat|expose|tool)|trial|vacuum excavat|expose|isolat|depth stop|scan/i, E + "expose services by hand or vacuum excavation, or isolate them, before machines work near them"]]],
  ["excavation", /trench|excavat|unsupported sides|sides (soften|collapse)|edge collapse|undermin|cave-?in|spoil|joint pit/i, [
    [/shor(e|ing)|trench box|batter|bench|slope|support|sheet/i, E + "sides supported, benched or battered to the design before anyone enters; no entry into an unsupported excavation"],
    [/inspect/i, A + "competent person inspects the excavation at the start of each shift and after rain, a fall of soil or a change of load"],
    [/(spoil|plant|vehicle|load|material).{0,60}(edge|back|away|distance)|stop block|barrier/i, E + "spoil, plant and vehicles kept back from the edge by barriers or stop blocks"]]],
  ["pressure_test", /(pressure|leak|hydro(static)?|pneumatic|strength)[- ]?(test|testing)\b|hydrotest|(line|pipe|system|assembly|vessel|component)\b.{0,20}\bunder test|over-?pressur|under pressure during|test (pressure|medium|fitting|fluid|plug)|plug or coupling|pressuris(ation|ed system)|pressure rises above/i, [
    [/exclusion|barrier|clear of|stand(ing)? clear|keep (people|persons|everyone|all).{0,40}(out|away|clear|back)|restricted|cordon|closed area|people (stay|out)|remote/i, A + "barriers around the test area and nobody inside while the pressure is raised"],
    [/relief|safety valve|pressure (limit|regulat|control)|regulator|rated|rating|not exceed|maximum/i, E + "relief valve and calibrated gauge on the test set, set for the lowest-rated item in the system"],
    [/(depressur|zero pressure|pressure (is )?released|release (the )?pressure|never tighten|no tightening|not tighten|not touch)/i, A + "pressure released to zero before a joint is touched, tightened or opened"]]],
  ["machinery", /unexpected (start|movement|flow)|start-?up|remote start|restart|entangle|nip point|moving parts|rotating|conveyor|drive (belt|shaft)|drawn in|agitator|control devices used|re-?energis\w+ (while|with|unaware)|(lock|isolation) (removed|by-?passed)|one lock|lock(s)? (control|and tag)|lift(ing)? released|unexpected movement|crush by moving|counterweight|landing doors.*move|safety gear/i, [
    [/lock|isolat|LOTO|de-?energi|blocked|mechanical(ly)? (block|secur)|disconnect/i, E + "energy isolated and locked, each person with a personal lock, before hands or body go into the danger zone"],
    [/try|prove|verif|test|zero[- ]energy|attempt|check/i, A + "zero energy proved by a start attempt or test after locking and before work"],
    [/guard|interlock|barrier|emergency stop|clear (of|to)|count|all (people|persons)|warning/i, A + "guards back in place and all people counted clear before restart"]]],
  ["arc", /arc[- ]flash/i, [
    [/isolat|dead|de-?energi|lock|remote/i, X + "work with the equipment isolated and proved dead; switching by remote control where it is fitted"],
    [/arc[- ](rated|flash)|boundary|barrier/i, P + "arc-rated clothing and face shield for the calculated incident energy, and others kept outside the arc boundary"]]],
  ["electrical", /electri|live (conductor|cable|part|supply|supplies|panel|work|equipment|terminal|test)|shock|energis|back-?feed|capacitor|voltage|believed dead|wrong circuit/i, [
    [/isolat|lock|dead|de-?energi|disconnect|switched? off|\bRCD\b|residual current|GFCI/i, X + "supply isolated and locked before work on or near conductors; live testing only where it cannot be done dead, under a separate permit"],
    [/prov(e|ed|ing)|test(ed)? (dead|for|before)|voltage (detector|indicator|test)|absence of voltage|dead test|\bRCD\b|insulation test|inspect|verif/i, A + "absence of voltage proved at the point of work with a detector that is tested before and after"]]],
  ["trapped", /(trapped|stored|residual|line|hydrocarbon|system)\b.{0,25}\bpressur|pressuris(ed|ing) (hydro|line|pipe|process|gas|steam|block|equipment|cut)|trapped|valve passing|isolation (incomplete|not|fail)|steam|not fully isolated|release (on opening|of (pressur|process|product|liquid|gas|energy)|when bolts|after isolation)|tie-in|hydraulic|stored energy|\bjoint\b.*bolts/i, [
    [/(positive isolation|blind|spade|double block|isolat|lock)/i, E + "positive isolation by blind, spade or proved double block and bleed, locked and tagged at every source"],
    [/zero (pressure|energy)|prov(e|ed|ing)|depressur|bleed|vent(ed)? (and|to)|drain/i, E + "system depressurised, drained and vented, and zero pressure proved at the point of work before opening"],
    [/line of fire|stand (clear|to|on)|stand to one side|slacken|loosen|behind|exclusion|barrier|people (out|away)|away from|face shield/i, A + "bolts slackened in steps on the side away from the worker, with the body out of the line of fire"]]],
  ["falling_lift", /lift(ing|ed|s)?\b.{0,60}(load|drop|swing|people|person|fail|rigging|panel|spool|heavy|equipment|beam)|suspended|\bloads? (swing|drop|shift|slip|turn)|sling|shackle|rigging|dropped (load|or swinging)|lifting (operation|gear|accessor)|lifts?\b.{0,20}\b(plan|area|near)|\bhook\b|tandem|hoist|spreader/i, [
    [/lift(ing)? plan|lift study|weight|load chart|capacity|appointed person|SWL|WLL|rated/i, A + "lift plan with confirmed weight, radius and centre of gravity, inside the load chart"],
    [/certif|inspect|colou?r cod|examin|tagged|test(ed)? (lifting|gear)/i, E + "certified lifting gear, inspected before use and marked with its working load"],
    [/exclusion|under (the |a )?(suspended )?load|barrier|barricad|drop zone|keep.{0,30}clear|cordon|clear of|closed (area|zone)/i, A + "closed area under and around the load; nobody stands under it at any time"]]],
  ["overturn", /overturn|tip(ping|s)? (over|forward)?|outrigger|soft ground|unstable ground|rig stability|machine instab|crane (instab|contact|set)|load chart|derating|wind (above|limit)|above the machine limit|topple|ground (condition|bearing|and area)|weather limit/i, [
    [/ground|bearing|mat(s)?\b|outrigger|level|platform|spreader|slope/i, E + "ground checked and load spread by mats or a prepared platform; outriggers fully set before work"],
    [/wind|load chart|rated|limit|capacity|speed|manufacturer/i, A + "work inside the load chart, wind and slope limits of the machine; stop when a limit is reached"]]],
  ["collapse", /collaps|falsework|formwork|scaffold\b.{0,30}(fail|collapse|instab)|structural|unstable (remaining|structure)|props?\b|load path|weak wall|blow-?out|wall fall|early striking|cladding falls|racking|unplanned fall|bracing/i, [
    [/design|engineer|calculat|temporary works|survey|manufacturer|load (limit|sign|notice|capacity)|sequence/i, A + "design or method accepted by a competent engineer before loading, altering or removing any support"],
    [/brac|prop|support|anchor|tie|shor|secured|repair/i, E + "bracing, ties or props fitted as designed before the structure carries load"],
    [/exclusion|barrier|keep.{0,30}(out|away|clear)|closed|inspect|hold point|strength/i, A + "nobody inside the collapse zone while supports are loaded, struck or removed; inspection before each change"]]],
  ["drowning", /drown|\bwater\b.{0,30}\b(deep|edge|body|near|over|hatch)|(over|near|into|deep) (open )?water|man overboard|falls? into water/i, [
    [/guardrail|barrier|cover|edge protection|platform|fence|hatch/i, E + "guardrails, covers or barriers between people and the water"],
    [/life ?jacket|buoyancy|lifebuoy|rescue|boat/i, P + "life jacket for everyone at the water, with lifebuoy, line and a practised rescue plan"]]],
  ["dropped", /dropped object|falling (object|item|material|core|debris|tool|load)|tools and (material|bracket)|struck by falling|objects? (fall|slip)|hit by an object|person hit|pane falls|dislodg|loose (material|coating|rock)|unstable material|debris/i, [
    [/toe ?board|net|lanyard|tether|secured|fan|canopy|cover|containment|tied/i, E + "toe boards, nets or covers in place and hand tools on lanyards"],
    [/exclusion|barrier|barricad|drop zone|below|cordon|closed|keep.{0,30}(out|clear|away)/i, A + "closed drop zone below the work with barriers and signs"]]],
  ["fall", /\bheight|fall(s|ing)? (from|through|into|of|off|over|arrest)|\bfalls?\b|fragile|open(ing|ings)?\b.{0,20}\b(edge|shaft|hatch|floor|facade)|edges?\b|leading edge|open bore|unprotected (hole|opening|deck)|harness|ladder|scaffolder|rope access|ejection/i, [
    [/guardrail|edge protection|platform|scaffold|MEWP|cover|barrier|cradle|handrail|landing (door|barrier)/i, E + "work from a platform with guardrails, or edges and openings closed with fixed covers or barriers"],
    [/harness|fall arrest|restraint|lanyard|anchor|net|airbag|two ropes|second rope|back-?up/i, P + "full-body harness fixed to a rated anchor wherever collective protection is missing"],
    [/rescue/i, A + "rescue plan and equipment ready before anyone works in a harness, because outside help comes too late"]]],
  ["vehicle", /vehicle|traffic|\bplant (movement|and traffic|near|operation|move)|pedestrian|reversing|forklift|truck|mobile plant|collision|struck by (plant|machine|vehicle)|(machine|excavator)s? (near|moving|and)|run ?over|trailer|tanker (roll|move)|road (travel|accident)|driv(er|ing)/i, [
    [/segregat|barrier|separate|walkway|one-?way|cone|exclusion|closed (road|lane|area)|crash|chock|wheel stop|seat ?belt|journey/i, E + "people and vehicles kept apart by barriers, separate routes or a closed area; parked vehicles braked and chocked"],
    [/banksman|signaller|spotter|marshal|camera|alarm|traffic (plan|control|management)|speed|journey|rest/i, A + "traffic plan with speed limit, and a signaller wherever a vehicle reverses near people"]]],
  ["hot_work", /weld|hot work|cutting\b.{0,30}(flam|spark|fire|torch)|torch|spark|grinding|flashback|backfire|flame/i, [
    [/remov(e|al|ed).{0,50}(combust|flammab|material)|clear.{0,40}(combust|flammab|area)|blanket|screen|cold (method|cut|work)|cover|shield|purge|clean/i, E + "combustible material removed or covered with fire blankets, and openings closed against sparks"],
    [/gas[- ]?test|gas (monitor|detect|free|check)|LEL|flammable gas.{0,20}(test|measure)/i, A + "gas test before the start and after each break where flammable gas or vapour can be present"],
    [/fire[- ]?watch/i, A + "fire watch with an extinguisher during the work and for at least 30 minutes after it"]]],
  ["toxic", /H2S|hydrogen sul|carbon monoxide|\bCO\b|exhaust|fumes?\b|toxic gas|refrigerant|ammonia|chlorine|poison|gas leak|toxic (or|and) flammable|toxic atmosphere|toxic and/i, [
    [/detect|monitor|alarm|gas test|measure/i, E + "gas detector with alarm at the work position, tested before use"],
    [/ventilat|outdoor|extract|closed|fresh air|upwind|isolat|scrubber|segregat|separate|never mix/i, E + "source closed or isolated and the area ventilated before people work there"],
    [/breathing|respirat|escape|mask|SCBA|evacuat|muster/i, P + "breathing apparatus or escape set for the gas where it can reach a dangerous level, within reach of each person"]]],
  ["nitrogen", /nitrogen (cloud|vent|leak)/i, [
    [/oxygen.{0,30}(monitor|meter|detector|alarm|read|measure)|(monitor|measure|check).{0,30}oxygen/i, E + "oxygen monitors with alarm at the vent, at low points and at the operator; everyone leaves below 19.5%"],
    [/barrier|restricted|closed (area|zone)|exclusion|sign|safe (place|location)|outdoor|upwind|away from/i, E + "nitrogen vented outdoors to a safe place, with barriers and signs around the vent and the opening"],
    [/breathing (air|apparatus)|SCBA|supplied air|rescue/i, A + "nobody goes to help without breathing apparatus; rescue from outside or by a team with supplied air"]]],
  ["fire_off", /system disabled|sprinkler shut/i, [
    [/fire (watch|patrol|warden)|patrol|temporary (fire|detect|alarm|cover)|extinguish|hose/i, A + "fire patrol and extra extinguishers while the fire system is out of service"],
    [/restor|re-?instat|return(ed)? to|tag|log|register|list|insurer|notif|inform|section|zone/i, A + "every disabled zone or valve tagged and logged, and its return to service checked at the end of each shift"]]],
  ["cutter", /table saw|guillotine|press brake/i, [
    [/guard|interlock|light curtain|two-hand|riving/i, E + "fixed or adjustable guard and emergency stop in place and tested before use"],
    [/push stick|isolat|lock|switched? off|clear of|hands/i, A + "hands kept away with push sticks or clamps, and the machine isolated before cleaning, blade change or clearing a jam"]]],
  ["confined", /confined|oxygen (deficien|enrich)|(unsafe|low|lack of|deficient|toxic or|no) (atmosphere|oxygen|air)|asphyx|entrant|vessel entry|(tank|chamber|manhole|sewer|pit|shaft)\b.{0,40}\b(atmosphere|gas|entry|oxygen|rescue)|atmosphere (changes|conditions)|low oxygen|gas from soil|entry not avoided|unauthori[sz]ed entry|space closed|out of sight/i, [
    [/gas[- ]?test|atmospher|oxygen.{0,30}(test|measure|monitor|meter|%)|(test|measure|monitor).{0,30}(oxygen|air|gas)|gas (monitor|detect)|\d-gas/i, A + "air tested before entry and monitored all the time: oxygen 19.5-23.5%, flammable gas below 10% LEL, toxic gas below its limit"],
    [/ventilat|fresh air|extract|purge|isolat|blind/i, E + "space isolated from all sources and ventilated with fresh air before and during entry"],
    [/attendant|standby|stand-by|top ?man|rescue/i, A + "attendant outside at all times and rescue equipment ready; nobody enters to rescue without breathing apparatus"]]],
  ["explosion", /explo|ignit|flammab|vapour|static|solvent|combustible dust|hazardous area|ex (equipment|protection)|classified|hydrogen/i, [
    [/ignition|Ex[- ](rated|certified|equipment|proof)|ATEX|IECEx|intrinsically|non-?spark|bond|earth|ground(ed|ing)|no (smoking|hot work|naked)|hot work/i, E + "ignition sources removed: Ex-rated equipment for the zone, bonding and earthing, no hot work"],
    [/ventilat|gas[- ]?test|gas (detect|monitor|check)|LEL|purge|inert|extract|clean|closed/i, E + "vapour kept below 10% LEL by ventilation or purging and checked with a gas detector"]]],
  ["fire", /\bfire|burning|smoke|evacuat/i, [
    [/extinguish|fire (blanket|hose|fighting|system|point|watch|detect|alarm|team|patrol)|suppress|sprinkler|detector/i, E + "suitable extinguishers or fire system ready at the work position"],
    [/separat|segregat|remov|away from|storage|housekeep|ignition|clear|combust|escape|evacuat|exit|inspect|smok/i, A + "combustibles kept apart from ignition sources and escape routes kept free"]]],
  ["silica", /silica|dust|abrasive/i, [
    [/wet|extract|suppress|vacuum|ventilat|enclos|substitut|silica-free/i, E + "dust held at source by water or extraction on the tool"],
    [/P3|FFP3|respirat|RPE|mask|blast helmet|supplied/i, P + "fit-tested respirator with P3 filter or supplied air"]]],
  ["mixing", /mix(ing|ed|es)?\b|incompatib|violent reaction|dangerous reaction|wrong (chemical|container|product)|reaction/i, [
    [/segregat|separate|dedicated|bund|label|coloured|different/i, E + "incompatible products stored, piped and transferred separately, with labelled connections"],
    [/never mix|not mix|SDS|data sheet|check|verif|compatib|second person/i, A + "product and label checked against the safety data sheet before each transfer; acid and hypochlorite never mixed"]]],
  ["chemical", /chemical|corros|acid|caustic|splash|toxic|molten|hazardous substance|hydrocarbon/i, [
    [/closed|enclos|ventilat|extract|pump|bund|splash|isolat|drain|automat|spill/i, E + "closed transfer or splash protection and ventilation at the point of exposure"],
    [/eye ?wash|shower|first aid|goggles|face shield|gloves|suit/i, P + "chemical-resistant gloves, suit and face protection from the safety data sheet, with eyewash and shower within reach"]]],
  ["tension", /tension|whip|injection|high[- ]pressure (jet|water|hose|spray|oil)|water jet|hose|projectile|eject|ropes? .{0,20}break|cylinder/i, [
    [/exclusion|line of fire|barrier|keep.{0,30}(clear|out|away)|stand (clear|back)|cordon|closed|secured|restrain|whip check|cage|chain/i, E + "ropes, hoses and cylinders restrained, and nobody in the line of fire while they are under load or pressure"],
    [/inspect|rated|certif|check|rating|dead-?man|discard/i, A + "condition and rating checked before each use; damaged parts taken out of service"]]]
];
export const familyOf = text => FAMILIES.find(f => f[1].test(text)) || null;
const DEADLY = /fatal|death|electrocution|asphyx|drown/i;
// Rows about small harm never stand for a hazard that can kill.
const MINOR = /ergonomic|manual handling|housekeeping|slips|same level|waste|noise|reporting/i;
const NOT_A_ROW = /^emergency - delayed first aid/i;
const HEDGE = /\b(consider|if (possible|feasible|practicable|available|time allows|needed)|where (possible|feasible|practicable|available)|as far as (possible|practicable)|when (convenient|possible)|optional|not (always )?(needed|necessary|required)|may be (skipped|omitted|waived)|preferably|ideally|try to|should be enough)\b/i;
const NEG = /\b(no need|without (a |an |the )?(permit|test|isolation|harness|guardrails?|barriers?|attendant|lock|relief)|do(es)? not (need|require)|not (used|needed|required|necessary)|is (waived|omitted))\b/i;
const kindOf = c => (/^\s*(eliminat|substitut|engineer|administrat|ppe)/i.exec(str(c)) || [""])[0].trim().toLowerCase().slice(0, 4), body = c => str(c).replace(/^\s*(Elimination( or substitution)?|Substitution|Engineering|Administrative|PPE)\s*:\s*/i, "");
const RANK = { elim: 0, subs: 1, engi: 2, admi: 3, "ppe": 4 }, rank = c => RANK[kindOf(c)] ?? 3;
const textOf = r => [r.hazard_category, r.hazard_source, r.exposure_mechanism].map(str).join(" . ");
const libText = h => [h.category, h.source, h.mechanism].map(str).join(" . ");
const tail = c => str(c).replace(/^[^-]*-\s*/, "");
export const hashOf = h => { let x = 2166136261; for (const c of str(h.source) + "|" + str(h.mechanism)) { x ^= c.charCodeAt(0); x = Math.imul(x, 16777619); } return (x >>> 0).toString(36); };
let index = null;
const byName = new Map(FAMILIES.map(f => [f[0], f]));
// A library hazard takes its family from the reviewed map; text written by a model is only compared with it.
export const familyOfHazard = h => { index ??= new Map(Object.entries(FAMILY_MAP).flatMap(([k, v]) => v.split(" ").map(x => [x, k]))); return byName.get(h.family || index.get(hashOf(h))) || null; };
const NEAR = [["hot_work", "explosion", "fire"], ["trapped", "pressure_test", "tension"], ["confined", "toxic", "nitrogen", "inert_entry"], ["electrical", "arc", "battery"], ["falling_lift", "overturn"], ["buried", "excavation"]], akin = (a, b) => a === b || NEAR.some(g => g.includes(a) && g.includes(b));
const looksLike = (r, f) => !!f && f[1].test(textOf(r));

// Reviewed fatal hazards for the user's own steps. outside: hazards of stages that the user's steps do not show.
const COMMON = /\b(set(ting)?( ?up)?|in place|carry(ing)? out|work(ing|s)?|area|site|equipment|plan(ning)?|prepar(e|ing|ation)|complete|clear|make|and|the|for|with)\b/gi;
// 2 for the same text, otherwise the share of common words without the general ones.
export const stepMatch = (step, name) => { if (step === name) return 2; const x = str(step).replace(COMMON, " "), y = str(name).replace(COMMON, " "); return Math.max(covers(x, y), covers(y, x)) * 0.5 + covers(x, y) * 0.5; };
// Which of the user's steps carries each step of the library; -1 when the user's steps do not show that stage.
// The sequence is kept: "inspect the area and set up fire precautions" can not land on "fire watch, inspect and hand back".
export function mapSteps(own, steps) {
  const M = own.length, n = steps.length, map = new Map(); if (!M || !n) return map;
  const match = own.map(name => steps.map(s => stepMatch(english(s), name))), gain = (j, i) => (match[j][i] >= 2 ? 5 : match[j][i]) + 0.25 * (1 - Math.abs(i / Math.max(n - 1, 1) - j / Math.max(M - 1, 1)));
  // best[j][i]: the best total for library steps 0..j when step j stands at the user's step i or before the next ones.
  const best = [], from = [];
  for (let j = 0; j < M; j++) {
    best.push([]); from.push([]); let top = -Infinity, at = 0;
    for (let i = 0; i < n; i++) { if (j && best[j - 1][i] > top) { top = best[j - 1][i]; at = i; } best[j].push((j ? top : 0) + gain(j, i)); from[j].push(at); }
  }
  let i = best[M - 1].indexOf(Math.max(...best[M - 1]));
  for (let j = M - 1; j >= 0; j--) {
    const same = match[j].findIndex(v => v >= 2);
    map.set(own[j], same >= 0 ? same : match[j][i] >= 0.38 || n >= Math.ceil(M * 0.7) ? i : -1); i = from[j][i];
  }
  return map;
}
// The form and the method statement can name the steps of a work differently from the library. For the most used works the library
// holds the step of every hazard for each of these lists. A list is used when the user's steps come from it.
const views = new WeakMap();
export function stageView(m, steps) {
  const lists = list(m?.step_lists); if (!lists.length) return m;
  // At least half of the steps must stand in the list word for word; own steps of the client are matched with the library's list.
  const same = names => steps.filter(s => names.includes(s)).length;
  let best = Math.max(same(list(m.steps)), Math.ceil(steps.length / 2) - 1), at = -1; lists.forEach((names, k) => { const v = same(names); if (v > best) { best = v; at = k; } });
  if (at < 0 && same(list(m.steps)) >= Math.ceil(steps.length / 2)) return m;
  if (!views.has(m)) views.set(m, new Map());
  const seen = views.get(m), key = at < 0 ? steps.join("\n") : at; if (seen.size > 20) seen.clear();
  if (seen.has(key)) return seen.get(key);
  let view;
  if (at >= 0) view = { ...m, steps: lists[at], hazards: m.hazards.flatMap(h => list(h.at?.[at]).map(i => ({ ...h, work_step: lists[at][i] }))) };
  else {
    // Own steps of the client: every list says where the hazard stands, by words and by place in the job. The step with the most support wins.
    const pos = (i, n) => i / Math.max(n - 1, 1), ready = x => /^(set(ting)? ?up|prepar|mobilis|plan|review|check|obtain|inspect|brief)/i.test(x), all = [list(m.steps), ...lists];
    // "Set up welding equipment" is preparation, not welding.
    const fit = all.map(names => names.map((name, j) => steps.map(english).map((x, i) => Math.min(1, stepMatch(x, name)) - (ready(x) !== ready(name) ? 0.4 : 0) + 0.6 * (1 - Math.abs(pos(i, steps.length) - pos(j, names.length))))));
    const sums = m.hazards.map(h => { const from = [[list(m.steps).indexOf(h.work_step)], ...lists.map((_, k) => list(h.at?.[k]))]; return steps.map((_, i) => from.reduce((t, js, k) => t + Math.max(-1, ...js.filter(j => j >= 0).map(j => fit[k][j][i])), 0)); });
    const home = sums.map(v => v.indexOf(Math.max(...v))), rows = m.hazards.map((h, n) => ({ ...h, work_step: steps[home[n]] }));
    // Two steps of the client can be one stage of the list ("cut the old supports", "weld the new ones"): an empty step gets the hazards that fit it almost as well.
    steps.forEach((x, i) => { if (home.includes(i)) return; m.hazards.map((h, n) => ({ h, n, v: sums[n][i] / sums[n][home[n]] })).filter(o => o.v >= 0.75 && !(i > home[o.n] && /before (the )?(permit|mobilis|any work|work|stage|hot work|ignition)/i.test(str(o.h.due)))).sort((p, q) => q.v - p.v || q.h.L * q.h.S - p.h.L * p.h.S).slice(0, 4).forEach(o => rows.push({ ...o.h, work_step: x })); });
    view = { ...m, steps: [...steps], hazards: rows };
  }
  seen.set(key, view); return view;
}
// Steps where the work is done. A step of the client that is only paperwork or photographs takes no hazards of the work.
export function workSteps(master, steps) {
  const known = new Set([...list(master?.steps), ...list(master?.step_lists).flat(), ...list(master?.hazards).map(h => h.work_step)]);
  const work = steps.filter(s => known.has(s) || !isAdminStep(s));
  return work.length ? work : steps;
}
export function fatalHazards(master, steps) {
  steps = workSteps(master, steps);
  master = stageView(master, steps);
  const all = list(master?.hazards).filter(h => (Number(h.S) >= 5 || DEADLY.test(list(h.consequences).join(" "))) && !NOT_A_ROW.test(str(h.category)));
  const map = mapSteps(list(master?.steps), steps);
  const rows = [], outside = [];
  for (const h of all) { const i = map.has(h.work_step) ? map.get(h.work_step) : -1; if (i >= 0) rows.push({ ...h, rS: Number(h.S) >= 4 ? Math.max(Number(h.S), Number(h.rS) || 0) : h.rS, step: steps[i] }); else outside.push(h); }
  return { rows, outside };
}
// Text for the step prompt: the model gets the numbers of the hazards it has to keep.
export const lockRaPrompt = hazards => hazards.length ? " FATAL HAZARDS OF THIS STEP FROM THE REVIEWED REFERENCE. Each one must have its own row; give its number in the field reviewed, and 0 for every other row. Make the row specific to the supplied facts, but keep the hazard, do not lower its severity, and keep its controls as definite requirements, never as something to consider. Return more than 7 rows when the list needs it. " + JSON.stringify(hazards.map((h, i) => ({ reviewed: i + 1, hazard: h.source, what_happens: h.mechanism, severity: h.S, main_controls: list(familyOfHazard(h)?.[2]).map(c => c[1]) }))) : "";

const similar = (r, h) => { const b = stems(h.source + " " + h.mechanism + " " + tail(h.category)), w = stems(textOf(r)); let n = 0; for (const x of b) if (w.has(x)) n++; return b.size ? n / b.size : 0; };
const strongText = c => { const t = body(c); return !HEDGE.test(t) && !NEG.test(t); };
function insert(controls, c) { const k = rank(c); let at = controls.findIndex(x => rank(x) > k); if (at < 0) at = controls.length; controls.splice(at, 0, c); }
// Makes sure that the main controls of the family stand in the step. siblings: rows of the same step and family.
export function lockControls(row, family, siblings = [row]) {
  const added = [], weak = [];
  for (const [seen, text] of family[2]) {
    const pool = siblings.flatMap(r => [...list(r.additional_controls), ...list(r.existing_controls)]).map(str), hits = pool.filter(c => seen.test(body(c)));
    if (hits.some(strongText)) continue;
    row.additional_controls = list(row.additional_controls).slice();
    // A softened wording is replaced, not repeated.
    const soft = row.additional_controls.findIndex(c => seen.test(body(c)));
    if (soft >= 0) { weak.push(row.additional_controls[soft]); row.additional_controls.splice(soft, 1); }
    insert(row.additional_controls, text); added.push(text);
  }
  return { added, weak };
}
const newRow = (h, k) => ({
  work_step: h.step, hazard_category: h.category, hazard_source: h.source, exposure_mechanism: h.mechanism, persons_exposed: list(h.persons).length ? list(h.persons) : ["Work crew"], potential_consequences: list(h.consequences),
  existing_controls: list(h.existing).some(x => !/^\(to be confirmed\)$/i.test(x)) ? h.existing : ["Site permit-to-work and safe-system-of-work arrangements (to be confirmed on site)"],
  initial_likelihood: Math.min(k, h.L), initial_severity: Math.min(k, h.S), residual_likelihood: Math.min(k, h.rL), residual_severity: Math.min(k, h.S >= 5 ? h.S : h.rS), initial_risk: "PENDING", additional_controls: list(h.controls).slice(),
  control_owner: h.owner || "Performing Authority", action_due: h.due || "Before work starts", verification: h.verify || "Supervisor check and sign-off", residual_risk: "PENDING"
});
// size: 5 or 3 for the standard matrices, 0 for the client's own matrix (its text is not recalculated).
export function lockRegister(doc, hazards, steps, { size = 5, band = null } = {}) {
  const rows = list(doc.hazard_scenarios).slice(), k = size || 5, log = { fatal: hazards.length, added: [], controls: 0, weak: 0, severity: 0 };
  const score = (r, n, kind) => "L" + r[n + "_likelihood"] + " x S" + r[n + "_severity"] + " = " + r[n + "_likelihood"] * r[n + "_severity"] + " (" + band(r[n + "_likelihood"] * r[n + "_severity"]) + ") \u2014 " + kind;
  const per = new Map(); for (const h of hazards) { if (!per.has(h.step)) per.set(h.step, []); per.get(h.step).push(h); }
    // One row stands for one kind of danger; it may cover several library rows of the same kind.
  const claim = new Map();
  for (const h of hazards) {
    const fam = familyOfHazard(h), nr = per.get(h.step).indexOf(h) + 1; let row = null, best = 0;
    for (const r of rows) {
      const s = similar(r, h), same = r.work_step === h.step, otherClaim = claim.has(r) && claim.get(r) !== fam?.[0], known = familyOfHazard(r)?.[0], kin = known ? known === fam?.[0] : !MINOR.test(str(r.hazard_category)) && looksLike(r, fam) && (s >= 0.5 || akin(familyOf(textOf(r))?.[0], fam[0]) || akin(familyOf(tail(r.hazard_category))?.[0], fam[0])), other = known && fam && known !== fam[0];
      const v = other ? 0 : same && r.reviewed === nr && (s >= 0.2 || kin) ? 2 + s : same && (s >= 0.6 || kin && s >= 0.2 && !otherClaim) ? 1 + s : !same && !known && s >= 0.8 ? s : 0;
      if (v > best) { best = v; row = r; }
    }
    if (!row) { row = newRow(h, k); rows.push(row); log.added.push(h.source); }
    row._fatal = true; if (!claim.has(row)) claim.set(row, fam?.[0]);
    // Severity follows the reviewed hazard. A hazard that can kill keeps it after the controls too: they lower the likelihood.
    const S = Math.min(k, Number(h.S)), rS = Number(h.S) >= 5 ? S : Math.min(k, Number(h.rS) || S); let up = false;
    if (Number(row.initial_severity) < S) { row.initial_severity = S; up = true; }
    if (Number(row.residual_severity) < rS) { row.residual_severity = rS; up = true; }
    if (up) { log.severity++; row._rated = true; }
    // Main controls: they may stand in this row or in a row of the same step about the same danger.
    if (fam) { const l = lockControls(row, fam, rows.filter(x => x.work_step === row.work_step && (x === row || looksLike(x, fam)))); log.controls += l.added.length; log.weak += l.weak.length; }
  }
  for (const row of rows) if (row._rated || row.initial_risk === "PENDING") {
    delete row._rated; const il = Number(row.initial_likelihood) || 0, rl = Number(row.residual_likelihood) || 0;
    if (!size || !band || !il || !rl) continue;
    if (rl * row.residual_severity >= il * row.initial_severity && il > 1) row.residual_likelihood = Math.min(rl, il - 1);
    row.initial_risk = score(row, "initial", "proposed, to be confirmed by the assessment team"); row.residual_risk = score(row, "residual", "proposed after controls are implemented");
  }
  doc.hazard_scenarios = rows.sort((a, b) => steps.indexOf(a.work_step) - steps.indexOf(b.work_step));
  return log;
}
export const unmark = doc => { for (const r of list(doc.hazard_scenarios)) { delete r._fatal; delete r._rated; delete r.reviewed; } return doc; };
