// Self-repair of a register built from the library, with no model call: a deadly hazard must not rest on
// paperwork and PPE alone, so it gets the engineering control that belongs to its kind of danger.
// A hazard of an unknown kind is left as it is; the quality check then reports it.
const THEMES = [
  [/untrained|unlicensed|unqualified|unauthori[sz]ed|without (experience|knowledge|a? ?licen[cs]e|papers)|not fit\b|competent person/i, "keyed or controlled access, so that only authorised and checked people can start the equipment or enter the work area"],
  [/not surveyed|as-built|certificates?\b|drawings?\b|history|permit (conditions|scope)|approved (change|method)|not (recorded|notified|understood|characterised)|handover|hand-?back|without (a )?licen[cs]e|results\b/i, "physical hold: barriers, lock-off or a tag at the work point stay in place until the check is completed and signed"],
  [/bolt|gasket|flange|torque|clamp/i, "calibrated torque or tensioning tools and marked tightening sequence; the joint stays supported and unpressurised until checked"],
  [/fatigue|long (shift|hour)|early start|drowsi/i, "plan lifting aids, task lighting and powered tools so the critical task is short and is not left to the end of a long shift"],
  [/signal|communication|shouting|radio|unclear control/i, "radios or headsets on a dedicated channel with a tested stop signal; lighting and mirrors where the signaller cannot be seen"],
  [/induction|unfamiliar|visitor|unauthori[sz]ed|bystander|public|third part/i, "rigid barriers and a controlled entry point so that only briefed and authorised people can reach the work area"],
  [/height|fall|edge|roof|ladder|scaffold|opening/i, "fixed edge protection, covered openings or a work platform before anyone approaches the edge; rated anchor points where a harness is still needed"],
  [/electric|live (part|cable)|arc flash|shock|power line/i, "isolate and lock off at the source and prove dead; residual-current protection on temporary supplies; insulating barriers where parts stay live"],
  [/confined|oxygen|asphyxi|toxic|h2s|gas release|vapour|fume/i, "forced ventilation and continuous gas monitoring with audible alarms; positive isolation (blinds or disconnection) of every line into the area"],
  [/fire|ignit|hot work|explos|flammab/i, "remove or blank off flammable material, fit fire blankets and spark containment, and keep gas detection running at the point of work"],
  [/lift|crane|sling|suspended|dropped object|falling (object|item)/i, "exclusion zone with rigid barriers under and around the load; certified lifting accessories and tag lines so nobody stands near the load"],
  [/pressure|hammer|stored energy|burst|whip|hydraulic|pneumatic|spring|tension/i, "isolate, depressurise and prove zero energy; whip checks, restraints and a relief device set below the rating of the weakest part"],
  [/vehicle|mobile plant|traffic|reversing|struck by plant/i, "physical separation of people and vehicles with barriers and marked routes; reversing cameras or alarms on plant"],
  [/excavat|trench|collapse|buried|cave-?in/i, "trench boxes, shoring or battered sides before entry; services located and marked, with spoil kept back from the edge"],
  [/rotating|entangl|nip|moving part|crush|trapped|pinch/i, "fixed or interlocked guards and lock-off before hands go near moving parts; mechanical stops or props under raised parts"],
  [/structur|anchor|fixing|alignment|torque|assembly|instab/i, "temporary supports and calibrated tightening tools; the item stays supported until the fixings are checked against the design"],
  [/needle|sharps|blood/i, "puncture-proof sharps containers and long-handled pickers, so that nothing sharp is touched by hand"],
  [/chemical|substance|coolant|acid|asbestos|silica|dust|biolog/i, "enclosed transfer or wet methods with local extraction and spill containment; eyewash and shower within immediate reach"],
  [/weather|wind(s|y)?\b|lightning|rain(s|fall)?\b|heat\b|cold\b|storm/i, "wind-speed monitoring and lightning warning with a fixed stop value; secured materials and a shelter for the crew"],
  [/water|drown|marine|tide/i, "edge barriers or nets over water, buoyancy aids and a rescue boat or recovery equipment ready"],
  [/differs|plan or the area changes/i, "barriers and lock-off stay in place, and work restarts only after the changed condition is isolated, fenced or supported"],
  [/tools?\b.*\b(left|material)|loose (bolt|tool)|materials? (stored|remaining|left)|deck space/i, "tool lanyards, a counted tool list and marked laydown areas, so that nothing is left or stacked in the work area"],
  [/leak|gasket|breaker|cable position/i, "isolation with a proven zero state and barriers at the leak or switching point before anyone approaches"],
  [/radiation|cumulative dose/i, "shielding, increased distance and personal dose meters with alarms"],
  [/snakes?|insects?|livestock|animals?|wildlife/i, "clear vegetation and hiding places before the crew arrives; fence livestock out; keep a snake-bite and sting kit with transport ready"],
  [/fewer supervisors|night shift/i, "task lighting and a fixed radio check-in; critical steps held at a barrier until the supervisor is at the point"],
  [/illness|alcohol|medication|bullying|reporting lines/i, "access control at shift start so that only people confirmed fit and named in the line of command enter the work area"],
  [/pig not matched/i, "pig passport checked against the line data; trap isolated, depressurised and interlocked before loading"],
  [/assessment copied/i, "physical hold point: the work area stays locked or barriered until the assessment is checked against the real job"],
  [/boards?\b|fittings?\b|remaining materials|plant movement/i, "barrier off the incomplete area and tag it out of use; repair with rated parts before anyone goes on it"],
  [/sludge|benzene|deposits/i, "clean by closed, remote or wet methods with continuous ventilation and exposure monitoring"],
  [/lash|cargo/i, "rated lashings and stoppers fitted to a lashing plan; nobody between cargo and fixed structure"],
  [/night travel|long drives|time zones/i, "vehicles with in-vehicle monitoring and arranged lodging, so that nobody drives long distances tired at night"],
  [/companies work in one job|immediate danger/i, "barriered exclusion zones with one controlled entry, so that work of one party cannot reach another"],
  [/organisational|planning|handover|information|document|records?|permit|review|survey|identification|safety by|false sense/i, "physical hold: barriers, lock-off or a tag at the work point stay in place until the check is completed and signed"],
];
// A key word counts only at the start of a word: "rain" is not in "untrained".
const WORDS = THEMES.map(([re, control]) => [new RegExp("\\b(?:" + re.source + ")", "i"), control]);
const HARDWARE = /^\s*(Elimination|Substitution|Engineering):/i;

export function strengthen(rows) {
  let added = 0;
  for (const r of Array.isArray(rows) ? rows : []) {
    const controls = Array.isArray(r.additional_controls) ? r.additional_controls : [];
    if (!(r.initial_severity >= 4) || controls.some(c => HARDWARE.test(c))) continue;
    // The source decides; its category only when the source says nothing. How it happens is too general to go by.
    const hit = [r.hazard_source, r.hazard_category].map(t => WORDS.find(([re]) => re.test(String(t || "")))).find(Boolean);
    if (!hit) continue;
    r.additional_controls = ["Engineering: " + hit[1], ...controls];
    added++;
  }
  return added;
}
