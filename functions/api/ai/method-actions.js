// Ordered good-practice actions by kind of operation. Used to write the step-by-step method for any step wording.
// Values that depend on the site, product or design are left to the approved document, never invented.
export const ACTIVITIES = [
  ["isolate", /\bisolat|lock[ -]?out|\bloto\b|lock and tag|depressur|drain|make safe|prove dead|\block off/i, [
    "Identify every energy source and isolation point on the drawing and confirm each one at the equipment by its tag",
    "Shut down in the agreed operating sequence and close, blank or open each isolation point as listed on the isolation certificate",
    "Fit a lock and tag at every point; each person working under the isolation has a lock or signs onto the lock box",
    "Release stored energy: vent, drain, discharge, lower or block as applicable",
    "Prove zero energy at the point of work, with the test instrument checked before and after use",
    "Have a second competent person verify the isolation and sign the certificate before work starts"]],
  ["gastest", /gas[ -]?test|atmospher|ventilat/i, [
    "Bump-test the gas detector and check its calibration date",
    "Ventilate the area or space and keep ventilation running during the work",
    "Test at top, middle and bottom levels and at the work point for oxygen, flammable gas and the toxic gases expected",
    "Compare the readings with the limits on the permit; do not start if any reading is outside them",
    "Record the readings, time and tester's name on the permit and display them at the work point",
    "Repeat the test at the interval on the permit and after every break or change in conditions"]],
  ["confined", /confined|\benter\b|\bentry\b|entrant|man-?way/i, [
    "Confirm that the entry permit, gas test, isolation and rescue equipment are in place at the entry point",
    "Post the standby person and start the entry log; test the communication method",
    "Enter one at a time with a personal gas monitor worn in the breathing zone",
    "Carry out the work from the planned position and keep hoses and cables clear of the exit",
    "Leave at once on an alarm, on loss of ventilation or communication, or on the standby person's order",
    "Log everybody out and account for tools before the space is closed"]],
  ["lift", /\blift(ing|ed)?\b|crane|hoist|\brig(ging)?\b|sling|slew|\bland the load/i, [
    "Confirm the load weight, centre of gravity and lifting points against the lift plan",
    "Inspect the lifting equipment and accessories and check the colour code or examination date",
    "Set up on firm, level ground and barricade the lifting and landing areas",
    "Attach the load as shown in the lift plan and fit tag lines",
    "Make a trial lift just clear of the ground; check balance, brakes and rigging",
    "Lift and move the load smoothly under one designated signaller, with nobody under it",
    "Land the load on prepared supports, confirm it is stable and only then release the rigging"]],
  ["weld", /\bweld|braz|solder|hot work|flame cut|torch/i, [
    "Remove or cover combustible material around, above and below the work point and place extinguishers within reach",
    "Check the welding set, leads, return clamp, hoses, regulators and flashback arrestors",
    "Confirm that the gas test is valid and the fire watch is in position",
    "Prepare and fit up the joint as required by the approved welding procedure",
    "Weld or cut in the planned sequence with screens and fume extraction in use",
    "Clean and visually inspect the work, then mark or record it",
    "Keep the fire watch in place for the period stated on the permit and recheck the area for hot spots"]],
  ["excavate", /excavat|trench|\bdig|shoring|earthwork/i, [
    "Mark buried services from drawings and a locator survey and expose them by hand digging",
    "Set out the excavation and fence it off; keep the spoil and plant back from the edge",
    "Excavate in stages and install the support, batter or bench before anyone enters each stage",
    "Provide safe access and exit and keep surface water out",
    "Have a competent person inspect the excavation at the start of each shift and after rain, vibration or a change",
    "Record the inspection and keep people out until any defect is corrected"]],
  ["backfill", /backfill|compact/i, [
    "Inspect and accept the installed work before it is covered",
    "Remove supports progressively from the bottom as the fill comes up, from a safe position",
    "Place the fill in layers and compact each layer as specified",
    "Install warning tape or markers above buried services",
    "Test the compaction where the specification requires it and record the result",
    "Reinstate the surface and leave the area level and clear"]],
  ["concrete", /concret|\bpour|formwork|rebar|reinforcement|shotcret|grout|cure and strike|screed/i, [
    "Check formwork, reinforcement, inserts and access platforms against the drawing and sign the pre-pour check",
    "Confirm the mix, delivery ticket and time limit for each load before discharge",
    "Discharge from a controlled position with a signaller for the truck and pump",
    "Place in even layers without overloading the formwork and compact each layer",
    "Watch the formwork and supports during the pour and stop if they move",
    "Finish, protect and cure as specified; do not strike the formwork until the required strength is confirmed"]],
  ["stripout", /strip[ -]?out|soft strip/i, [
    "Confirm that services in the area are dead and that the hazardous-material survey covers every item to be removed",
    "Mark the walls, columns and bracing that must not be cut or removed at this stage",
    "Remove loose items, fittings, glass and ceilings first, one room or bay at a time",
    "Take out non-load-bearing parts by hand or with light tools and wet the work to hold dust down",
    "Stop and report any hidden service, suspect material or unexpected load-bearing part",
    "Sort the material at source and clear it before floors or routes are overloaded",
    "Inspect the stripped area with the supervisor and record it as ready for structural work"]],
  ["demolish", /demoli|dismantl|\bstrike\b/i, [
    "Confirm that services are dead and that the hazardous-material survey covers the area",
    "Check the stability of the structure or assembly and install the temporary supports shown in the approved sequence",
    "Clear people from the drop zone and post a watch at the access points",
    "Remove parts from the top down and in the reverse order of assembly unless the approved sequence says otherwise",
    "Lower or lift down each part under control; do not throw or drop material outside an enclosed chute",
    "Remove debris regularly so floors and platforms are not overloaded",
    "Leave the remaining structure stable and barricaded at every break and at the end of the shift"]],
  ["erect", /\berect(?!ion (sequence|plan))|\binstall|assembl|position (steel|spools|members)|\bfit-?up|\bfit\b(?! and inflate)|\bset members|fix panels|lay\b|laying|mount/i, [
    "Check the materials and components against the drawing or specification and reject damaged items",
    "Set out the position, levels and supports and have them checked",
    "Bring the components to the work point in installation order without overloading platforms or floors",
    "Place and temporarily secure each component before releasing it",
    "Align, adjust and complete the permanent fixing as specified",
    "Inspect the completed section and record it before the next section starts"]],
  ["breakopen", /\bbreak (the|a|open)|\bopen (the|up)|remove (the )?(old|gasket|flange|valve|cover|pump)|disconnect|hot tap/i, [
    "Confirm at the work point that this is the correct item and that the isolation is still in force",
    "Place drip trays, barriers and the gas detector and stand clear of the line of fire",
    "Loosen the fixings furthest from you first and only partly, so that trapped pressure or liquid releases away from you",
    "Stop and re-secure if there is any unexpected release; continue only after the isolation is proved again",
    "Remove the item with the planned lifting or handling aid",
    "Blank or cover open ends and clean and inspect the faces"]],
  ["bolt", /torque|tension|\bbolt|gasket|flange|reassembl|reinstall/i, [
    "Verify the type, size, rating and condition of gaskets, bolts and nuts against the specification",
    "Align the joint without forcing it and insert the fixings by hand",
    "Tighten in the approved pattern and in stages to the specified value with a calibrated tool",
    "Keep hands clear of pinch points and the reaction arm",
    "Make a final check pass, then mark and tag the joint",
    "Record the tool number, value applied and name of the person who did the work"]],
  ["test", /\btest(?! the water|s in the lab)|commission|energi[sz]e|start-?up|trial run|leak check|\bpressuri[sz]e|raise pressure|verify operation/i, [
    "Check that the approved test procedure, limits and acceptance criteria are at the work point",
    "Check the calibration of instruments and the settings of relief or trip devices",
    "Clear and barricade the test area; only named people stay at the test point",
    "Bring the system up in stages and hold and check at each stage",
    "Do not adjust or tighten anything while the system is under pressure or energised",
    "Record the results and compare them with the acceptance criteria",
    "Return the system to a safe condition and remove the temporary test equipment"]],
  ["electrical", /electric|cable|circuit|switch|panel|earthing|wiring|joint(ing)? /i, [
    "Confirm the circuit identity from the drawing, the label and a test at the work point",
    "Prove dead and apply earths or shorting links where required",
    "Cover or barrier adjacent live parts",
    "Carry out the work to the drawing with insulated, rated tools",
    "Check connections, labels and enclosure covers and carry out continuity and insulation tests",
    "Remove earths and tools and get the authorised person's release before the supply is restored"]],
  ["height", /height|scaffold|\broof|ladder|mewp|harness|facade|sheeting/i, [
    "Check the inspection tag of the scaffold, MEWP or ladder before use",
    "Close off the area below and post signs",
    "Fit guardrails, nets or covers first; clip on to the approved anchor where a fall is still possible",
    "Raise tools and materials in bags or by hoist, with tools tethered",
    "Work only from the protected platform; do not climb on guardrails or overreach",
    "Come down and make the platform safe if wind, rain or lightning exceeds the limits on the permit"]],
  ["paint", /paint|coat|blast|primer|waterproof|membrane|insulat|clad|adhesive|resin/i, [
    "Check the product data and safety data sheets and the batch and expiry dates",
    "Mask or screen the surrounding area and start the ventilation or extraction",
    "Prepare the surface to the specified standard and have it accepted",
    "Check surface temperature, humidity and dew point against the product limits",
    "Mix only the quantity needed and apply each layer to the specified thickness and interval",
    "Keep ignition sources away while vapour is present",
    "Inspect the finished work, record the readings and protect it until it has cured"]],
  ["cutgrind", /\bcut|grind|drill|saw\b|core\b|machining|crush|break out|chip/i, [
    "Check the tool, guard, disc or bit rating, cable and dead-man switch before use",
    "Scan for hidden services and mark the cutting or drilling line",
    "Clamp or support the workpiece so that it cannot move or fall when it is cut through",
    "Use water suppression or extraction and keep other people outside the debris zone",
    "Let the tool do the work without forcing it and stop it fully before putting it down",
    "Deburr, clean up and collect the slurry, dust or offcuts"]],
  ["transfer", /transfer|decant|dosing|\bdose\b|unload(ing)? (the )?(chem|tank|fuel)|refuel|\bfill/i, [
    "Confirm the product, quantity and receiving container or tank from the label and the paperwork",
    "Check the free capacity, hoses, couplings, valves and secondary containment",
    "Bond and earth the equipment where the product is flammable",
    "Connect, open the valves slowly and start at a low flow while checking for leaks",
    "Stay at the transfer point for the whole operation",
    "Stop the flow, drain the hose into containment, disconnect and cap the ends",
    "Label the container and record the quantity transferred"]],
  ["sample", /sampl|test the water|tests in the lab/i, [
    "Confirm the sample point, the substance and the number of samples from the sampling plan",
    "Check that the containers are clean, compatible and labelled before sampling",
    "Stand to the side of or upwind from the sample point and open it slowly",
    "Flush the line into a closed or contained drain before the sample is taken",
    "Fill to the marked level, close the sample point first and then seal the container",
    "Record the time, place and name and transport the samples upright in a secured carrier",
    "Analyse or test by the approved method and compare the result with the limits"]],
  ["load", /\bload(ing)?\b(?! chart)|unload|cargo|\bcarry\b(?! out)|stack|\bstore|transport|haul|deliver|manual handling|pick up/i, [
    "Check the weight, shape and packaging of the load and choose the handling aid",
    "Walk the route and the landing place and clear obstructions",
    "Separate pedestrians from vehicles and appoint a signaller for reversing",
    "Load evenly within the rated capacity and secure the load before moving",
    "Move at low speed with a clear view, or with a signaller where the view is blocked",
    "Set down on a level, stable surface and check that the stack or rack is within its limit"]],
  ["drive", /\bdriv(?!e or bore|e the pile)|travel|operate (the )?(plant|machine|forklift|vehicle)|mobile plant|journey/i, [
    "Complete the pre-use check of brakes, steering, lights, alarms, tyres and seat belt",
    "Confirm that the operator is authorised for this machine",
    "Follow the marked route and speed limit and give way at crossing points",
    "Keep people out of the slewing and reversing zone and stop if anyone enters it",
    "Keep buckets, forks and attachments low while travelling",
    "Park on level ground with attachments lowered, the brake applied and the key removed"]],
  ["clean", /\bclean|sludge|flush|jet|wash|housekeep|decontam/i, [
    "Confirm what residue is present and which cleaning method and product are approved",
    "Contain the area so that liquid and debris cannot reach drains or walkways",
    "Start with the least aggressive method and work from top to bottom and towards the collection point",
    "Collect the residues in compatible, labelled containers",
    "Rinse or wipe down and inspect that the surface meets the agreed standard",
    "Clean and store the equipment and dispose of waste through the approved route"]],
  ["inspect", /inspect|examin|survey|assess|measure|audit|walk[ -]?round|monitor|\bcheck (alignment|condition)|radiograph|ndt|expos/i, [
    "Review the previous records and the acceptance criteria before going to the work point",
    "Check that the instruments are in calibration and suitable for the area",
    "Make the access safe and confirm the status of the equipment with its owner",
    "Inspect in a fixed order so that no item is missed and record each finding with its location and photo where allowed",
    "Report anything unsafe at once and make the area safe before continuing",
    "Compare the findings with the criteria, agree the actions, owners and dates and sign the record"]],
  ["repair", /repair|replac|maintain|servic(e|ing)\b|overhaul|renew/i, [
    "Confirm the fault and the parts needed against the manual or drawing",
    "Mark parts and connections before removal so that they go back in the same position",
    "Remove the worn or defective part with the correct tool and support heavy parts",
    "Clean and inspect the seating, housing or adjacent parts and record wear",
    "Fit the approved replacement to the manufacturer's instructions",
    "Turn by hand or function-check before guards are refitted and the equipment is returned"]],
  ["closeout", /clos(e|ing)|hand[ -]?(over|back)|reinstat|clear (up|away|the)|complete|\bfinish|demobil|restor|return to|records?\b|remove (barriers|containment|signs|equipment|locks|waste|debris|the traffic)|de-isolat/i, [
    "Inspect the finished work against the scope and clear any open item or record it with an owner",
    "Count tools, materials and people out of the work area",
    "Refit guards, covers, gratings and labels",
    "Remove locks, tags and temporary equipment in the agreed order after confirming that everyone is clear",
    "Remove waste and leave the access and escape routes clear",
    "Sign off the permit and certificates with the issuer and hand the area and records to the owner"]],
  ["setup", /set[ -]?up|barrier|exclusion|mobilis|prepar|guard\b|signage|enclosure|containment/i, [
    "Walk the area with the supervisor and agree the work zone, access and escape routes",
    "Put up barriers and signs that state the hazard and the contact person",
    "Bring in only equipment that has been inspected and is within its test date",
    "Place extinguishers, first-aid and spill equipment where the crew can reach them",
    "Check the lighting, power supply, weather exposure and ground conditions",
    "Ask the supervisor to accept the set-up before the work starts"]],
  ["plan", /\bplan|review|brief|toolbox|permit|scope|identify|schedule|notif|agree/i, [
    "Review the scope, drawings and risk assessment and visit the work location",
    "Confirm that the crew, equipment and materials match this method statement",
    "Obtain the permits and certificates and check their dates, limits and work location",
    "Agree interfaces and timing with the area authority and neighbouring crews",
    "Hold the briefing at the work location: sequence, roles, hold points, stop-work and emergency actions",
    "Ask crew members to repeat back the critical points, then have everyone sign the briefing record"]]
];
const SUPPORT = new Set(["plan", "setup", "inspect", "closeout"]);
// Picks at most two operations a step describes, in the order in which they appear in its text.
export function activitiesFor(stepText, methodText = "") {
  const tidy = t => String(t || "").replace(/\b(hot work|confined space( entry)?|work[- ]at[- ]height|excavation|lifting|electrical( work)?|entry)\s+(permit|certificate)/gi, "permit").replace(/\b(welding|lifting|cutting|test|access|electrical|blasting|painting|handling) (equipment|gear|set|kit|aids?|plan|procedure|zone|area)/gi, "$2");
  const find = t => ACTIVITIES.map(([id, re, acts]) => { const m = re.exec(t); return m ? { id, at: m.index, acts } : null; }).filter(Boolean).sort((a, b) => a.at - b.at);
  const text = tidy(stepText);
  let own = find(text);
  if (own.some(k => k.id === "weld")) own = own.filter(k => k.id !== "cutgrind");
  if (own.some(k => k.id === "breakopen")) own = own.filter(k => k.id !== "repair");
  // A step that opens with planning, set-up, inspection or close-out words describes that, whatever else it mentions.
  if (/^\s*(plan|review|prepare|obtain|brief|identify|agree|schedule|notify|survey|set[ -]?up)\b/i.test(text)) own = own.filter(k => SUPPORT.has(k.id) || k.id === "isolate" || k.id === "gastest");
  else if (/^\s*(inspect|check|examine|close|complete|hand|clear|remove (equipment|tools|barriers|containment))\b/i.test(text)) own = own.filter(k => SUPPORT.has(k.id) || ["clean", "test", "repair"].includes(k.id));
  if (/^\s*prepare the surface/i.test(text)) own = find("paint preparation").slice(0, 1);
  if (own[0]?.id === "closeout") own = own.filter(k => k.id !== "plan" && k.id !== "setup");
  if (!own.length) own = find(tidy(methodText)).slice(0, 1);
  if (own.length > 2) { const op = own.filter(k => !SUPPORT.has(k.id)), sup = own.filter(k => SUPPORT.has(k.id)); own = (op.length >= 2 ? op.slice(0, 2) : [...op, ...sup].slice(0, 2)).sort((a, b) => a.at - b.at); }
  return own;
}
