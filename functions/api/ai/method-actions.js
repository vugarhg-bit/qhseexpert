// Ordered good-practice actions by kind of operation. Used to write the step-by-step method for any step wording.
import { english } from "./step-words.js";
// Values that depend on the site, product or design are left to the approved document, never invented.
export const ACTIVITIES = [
  ["isolate", /\bisolat|lock[ -]?out|\bloto\b|lock and tag|depressur|drain|make safe|prove dead|\block off/i, [
    "Identify every energy source and isolation point on the drawing and confirm each one at the equipment by its tag",
    "Tell the operators and affected users, then shut down in the agreed operating sequence",
    "Close, blank, rack out or open each isolation point in the order listed on the isolation certificate",
    "Fit a lock and tag at every point; each person working under the isolation has a lock or signs onto the lock box",
    "Release stored energy: vent, drain, discharge, lower or block as applicable, and let hot parts cool",
    "Try to start or open the system at the normal control to show that it stays isolated",
    "Prove zero energy at the point of work, with the test instrument checked before and after use",
    "Have a second competent person verify the isolation and sign the certificate before work starts"]],
  ["gastest", /gas[ -]?test|atmospher|ventilat/i, [
    "Bump-test the gas detector and check its calibration date and the battery",
    "Ventilate the area or space, place the fresh-air inlet away from exhausts and keep ventilation running during the work",
    "Test from outside first with a probe or sample line at top, middle and bottom levels, allowing for the length of the line",
    "Read in this order: oxygen, flammable gas, then the toxic gases expected",
    "Compare the readings with the limits on the permit; OSHA 1910.146 treats oxygen below 19.5% or above 23.5% and flammable gas above 10% of the lower explosive limit as hazardous",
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
    "Set up the crane or hoist on firm, level ground, with outriggers fully extended on load-spreading pads where fitted",
    "Inspect the lifting equipment and accessories and check the colour code or examination date",
    "Barricade the lifting, slewing and landing areas and place prepared supports at the landing point",
    "Attach the load as shown in the lift plan, protect slings from sharp edges and fit tag lines",
    "Bring the hook over the centre of gravity and make a trial lift just clear of the ground; check balance, brakes and rigging",
    "Lift, slew and travel smoothly under one designated signaller, with nobody under the load",
    "Lower onto the prepared supports, keep the weight on the hook until the load is stable or fixed and only then release the rigging"]],
  ["weld", /\bweld|braz|solder|hot work|flame cut|torch/i, [
    "Remove or cover combustible material around, above and below the work point and place extinguishers within reach",
    "Check the welding set, leads, return clamp, hoses, regulators and flashback arrestors; clamp the return lead close to the weld",
    "Confirm that the gas test is valid and the fire watch is in position",
    "Clean the joint to bright metal and prepare the bevel, root gap and alignment required by the approved welding procedure (WPS)",
    "Preheat if the WPS requires it and check the temperature before the arc is struck",
    "Tack, then weld in the planned pass sequence with the consumable and parameters on the WPS",
    "Remove slag and check each pass before the next one; keep within the interpass temperature",
    "Let the weld cool as specified, clean it, inspect it visually and mark the weld and welder number",
    "Keep the fire watch in place for the period on the permit, at least 30 minutes under OSHA rules, and recheck the area for hot spots"]],
  ["slungload", /\b(lower|lay)\w*\b.{0,60}\b(excavator|crane|hiab|forklift|telehandler)|\b(excavator|crane|hiab)\b.{0,40}\blower/i, [
    "Confirm the weight of the load, the radius and that the machine is rated and certified for lifting; check the slings and lifting point",
    "Set the machine on firm level ground, back from any excavation edge, and barrier off the lifting area",
    "Sling the load, test lift it just clear of the ground, then move and lower it slowly on the signals of one signaller with tag lines attached",
    "Keep everyone out from under and beside the suspended load; approach to guide it only when it is just above its final position",
    "Seat the load on its prepared bed and check it is stable before the slings are released"]],
  ["purge", /\bpurg\w*\b|\binert(ing)?\b|nitrogen/i, [
    "Confirm the purge boundary, vent point and target oxygen level, and isolate everything outside the boundary",
    "Barrier off the vent point and any space where nitrogen can collect, and place oxygen monitors there",
    "Introduce the gas slowly and keep the pressure below the limit of the weakest item in the boundary",
    "Test the oxygen level at the planned points until the target is reached, then close and tag the valves"]],
  ["dewater", /\bpump\w* out\b.{0,20}water|dewater|\bwater from the (pit|excavation|trench|sump)/i, [
    "Check that the water is free of fuel and chemicals and agree the discharge point before pumping",
    "Set the pump on firm ground outside the excavation; keep engine-driven pumps in open air",
    "Protect cables and hoses, use a residual current device and never enter the water while equipment is energised",
    "Watch the sides and the water level while pumping and stop if the ground starts to move"]],
  ["prune", /\bprun(e|ing)\b|\bfell(ing)?\b.{0,20}tree|\btrees?\b.{0,20}(cut|trim)/i, [
    "Check the tree, the fall zone and overhead lines; keep the agreed distance from power lines or have them isolated",
    "Barrier off the drop zone and post a ground person before any cut",
    "Cut in small sections with the planned access, lowering heavy branches under control",
    "Clear the arisings and check for hanging or split branches before the barriers come down"]],
  ["asphalt", /\basphalt|bitumen (surfac|pav|lay)/i, [
    "Set out the traffic management and keep people away from reversing delivery vehicles and the paver",
    "Check the base level, cleanliness and tack coat, and confirm the delivery temperature",
    "Lay and compact in the planned passes, with the roller kept clear of people on foot and open edges",
    "Check levels, joints and compaction and open to traffic only when the surface has cooled"]],
  ["insulation", /^(?!.*\b(measure|test|check|resistance|megger))(?=.*(\binsulation\b|\blagging\b))/i, [
    "Confirm that the surface is isolated, cool, inspected and released for insulation",
    "Cut and fit the material to the specified thickness with joints staggered and no gaps",
    "Control dust and fibres; wear the respiratory protection, gloves and coveralls from the data sheet",
    "Fix the cladding with sealed laps facing downwards and leave flanges and test points accessible"]],
  ["lubricate", /\blubricat|\bgreas(e|ing)\b/i, [
    "Stop and isolate the machine before reaching to any lubrication point near moving parts",
    "Confirm the lubricant grade and quantity against the manufacturer's instructions and clean the points before filling",
    "Apply the specified quantity, wipe up spills and dispose of used oil and rags as hazardous waste",
    "Refit guards and covers and record the date, lubricant and quantity"]],
  ["barrier", /^(install |erect |set up )+(the )?(barriers?|fencing|fence|cordon)\b|^set up barriers\b/i, [
    "Agree the extent of the exclusion zone from the risk assessment, including the drop zone and vehicle routes",
    "Place rigid barriers and warning signs on every approach before the work starts",
    "Keep a safe marked route for pedestrians and an access point for the emergency services",
    "Check the barriers at the start of each shift and after any change, and keep people not involved outside"]],
  ["scaffold", /^(install|erect|build) (the )?scaffold(ing)?\b/i, [
    "Confirm the scaffold design or standard configuration, the loading and the ground bearing before erection",
    "Only competent scaffolders erect it, with the drop zone barriered and a safe erection sequence that prevents falls",
    "Fit base plates, ties, guard rails, toe boards and safe ladder or stair access as the design requires",
    "Inspect the completed scaffold, tag it as safe for use and repeat the inspection at least every seven days and after bad weather"]],
  ["handover", /^(hand ?over|hand back)\b/i, [
    "Walk through the finished work with the client or area owner and agree any open items",
    "Hand over the test results, inspection records, drawings and operating information",
    "Return permits, confirm isolations and barriers are removed or transferred, and state the condition of the plant",
    "Obtain the signature of acceptance and record who now controls the area and equipment"]],
  ["cableremove", /^(remove|strip out|pull out) (the )?(old )?cables?\b/i, [
    "Confirm the cable is the one to be removed and prove it dead at both ends before cutting",
    "Disconnect and label the ends, and cap or remove the glands so that nothing can be re-energised",
    "Withdraw the cable without damaging the live cables on the same tray or in the same duct",
    "Coil and remove the old cable and update the cable schedule and drawings"]],
  ["boxup", /^close (up )?(the )?(manway|manhole|hatch|cover|confined space|vessel|tank)\b/i, [
    "Confirm by name that every person, tool and material is out of the space",
    "Have the inside inspected and accepted before the cover is fitted",
    "Fit a new gasket and tighten the cover bolts in the specified sequence and torque",
    "Cancel the entry permit and record the closure"]],
  ["sweep", /^(sweep|collect (the )?(waste|rubbish|debris)|clean up the floor)\b/i, [
    "Separate the waste by type at the point of collection and keep hazardous waste apart",
    "Wear gloves and safety footwear; lift sharp or heavy items with tools or two persons",
    "Damp down or vacuum dust rather than dry sweeping it",
    "Put the waste in the labelled containers and leave routes and exits clear"]],
  ["jacking", /\bjack(ing)? up\b|change (the )?(tyre|tire|wheel)/i, [
    "Park on firm level ground, apply the brake, isolate the ignition and chock the wheels",
    "Use a jack and axle stands rated for the vehicle at the manufacturer's lifting points",
    "Never go under or reach beneath a vehicle held only by a jack; keep clear of the tyre during inflation",
    "Tighten the wheel nuts to the specified torque and check them again after lowering"]],
  ["battery", /\bcharg(e|ing) (the )?batter/i, [
    "Charge only in a ventilated area with no smoking, flames or sparks",
    "Wear eye protection and acid-resistant gloves; keep an eyewash at hand",
    "Connect and disconnect with the charger switched off and in the manufacturer's order",
    "Check temperature and electrolyte level and record the charge"]],
  ["ropesplice", /\bsplic(e|ing)\b.{0,20}rope/i, [
    "Confirm the rope type, diameter and the splicing method permitted by the manufacturer",
    "Only a competent splicer does the work, with the rope secured against spring-back",
    "Make the splice to the specified tucks and length and protect the ends",
    "Proof test and tag the finished assembly before it is used for lifting"]],
  ["finishes", /\b(plaster|glaz(e|ing)|hang (the )?doors?|ceiling tiles?|wall tiles?|floor tiles?)\b/i, [
    "Check the substrate, dimensions and materials against the drawing and protect finished surfaces",
    "Use a stable platform at height and two persons or lifting aids for heavy or glazed panels",
    "Fix or apply the material to the manufacturer's instructions and keep dust controlled",
    "Check line, level, fixings and operation, and remove offcuts and protection"]],
  ["setout", /\b(mark(ing)? out|set(ting)? out)\b/i, [
    "Confirm the drawing revision, control points and benchmarks before marking",
    "Separate the survey team from moving plant and traffic with barriers or a spotter",
    "Mark lines, levels and service positions clearly and check them by a second measurement",
    "Record the setting-out check and have it accepted before the work that follows"]],
  ["brickwork", /\bbrickwork\b|\bblockwork\b|\bmasonry\b|\blay(ing)? (the )?(bricks?|blocks?)\b/i, [
    "Check lines, levels, ties and movement joints against the drawing before laying",
    "Load out bricks and blocks within the platform rating and lift them without twisting or overreaching",
    "Lay to the permitted daily height and support new work against wind",
    "Check line, plumb and joints and protect fresh work from rain and frost"]],
  ["radiography", /\bradiograph|\bx-?ray/i, [
    "Issue the radiation permit and confirm the source, the licensed radiographer and the emergency arrangements",
    "Barrier off the controlled area at the calculated distance, post warning lights and signs and clear everyone out",
    "Monitor the dose rate at the boundary during every exposure and account for the source after it",
    "Survey the area, remove the barriers and record the results and doses"]],
  // Not for a tank or vessel without a pipe: that is cleaning, and "clean" below takes it.
  ["flush", /^(?!(?=.*\b(tank|vessel|silo|manhole|chamber)\b)(?!.*(\bpip|\blines?\b|\bloop\b)))(?=.*(\bflush(ing)?\b|\bblow(ing)? (through|down)\b))/i, [
    "Agree the flushing medium, pressure, boundary and discharge point and remove sensitive items from the line",
    "Secure hoses with whip checks and barrier off the discharge end",
    "Raise the flow gradually and keep everyone clear of the outlet",
    "Check cleanliness, depressurise, drain and reinstate the removed items"]],
  ["balancing", /\bbalanc(e|ing)\b|\bcalibrat\w*/i, [
    "Confirm the equipment identity, the acceptance limits and that the test instrument is within calibration",
    "Isolate before touching rotating or live parts and keep guards fitted during any run",
    "Adjust in small steps and repeat the reading under stable conditions",
    "Record the as-found and as-left values and tag the item"]],
  ["fireproofing", /\bfireproofing\b|fire[- ]?proof\w*|intumescent/i, [
    "Check the product data sheet, the surface preparation and the required thickness for each member",
    "Ventilate the area and wear the respiratory and skin protection stated on the data sheet",
    "Apply in layers within the temperature and humidity limits and protect surrounding work",
    "Measure the dry film thickness, repair defects and record the result"]],
  ["spading", /\b(insert|fit|remove|swing|turn) (the )?(spade|blind|spectacle)\b|\bspading\b|de-?blind/i, [
    "Check the isolation register and confirm the line is depressurised, drained and vented at the joint",
    "Wear the respiratory and face protection set by the permit and break the joint away from the body",
    "Fit or remove the spade of the correct rating with a new gasket and the bolts tightened in sequence",
    "Tag the position, update the register and leak-test before the isolation is released"]],
  ["pigging", /\bpig(ging)?\b(?! iron)/i, [
    "Confirm the pig type, line condition, pressure limits and that launcher and receiver are rated and inspected",
    "Depressurise, drain and verify zero pressure before any trap door is opened",
    "Keep everyone clear of the door and line axis while the pig is moving",
    "Track and receive the pig, handle debris as hazardous waste and close out the trap"]],
  ["tiein", /\btie[- ]?in\b|\bhot tap/i, [
    "Verify the tie-in point, material, design conditions and the approved engineering and welding procedure",
    "Confirm isolation or the live-line limits for flow, pressure and wall thickness before any hot work",
    "Make the connection under a permit with continuous gas monitoring and a fire watch",
    "Inspect, pressure test and record the joint before it is put into service"]],
  ["refrigerant", /\brefrigerant\b|\bre-?gas/i, [
    "Identify the refrigerant and confirm the technician is certified to handle it",
    "Ventilate the area and have no flames or hot surfaces near the system",
    "Recover, never vent, and charge by weight with rated hoses, gloves and eye protection",
    "Leak test, label the unit and record the quantities"]],
  ["unblock", /\bunblock|\bclear(ing)? (the )?(blockage|sewer|drain)/i, [
    "Check the line contents and test the atmosphere before opening any chamber",
    "Work from the surface with rods or jetting; do not enter without a confined space permit",
    "Wear waterproof gloves, face shield and protective clothing and keep hygiene facilities at hand",
    "Confirm free flow, close the covers and disinfect the tools"]],
  ["fumigate", /\bfumigat|pest control/i, [
    "Use only approved products and a licensed applicator, with the safety data sheet on site",
    "Remove or cover food and utensils, seal the area and post warning signs",
    "Wear the respirator and protective clothing stated on the label during application",
    "Ventilate for the stated period and confirm re-entry before the signs are removed"]],
  ["service", /\bservice (the )?(lift|escalator|elevator)\b|\b(lift equipment|escalator|elevator)\b.{0,20}\b(service|repair)|service lift equipment/i, [
    "Take the lift or escalator out of service, barrier every landing and post notices",
    "Isolate, lock out and prove dead before entering the pit, car top or machine space",
    "Only competent lift engineers work on safety gear, brakes and controls, never alone in the shaft",
    "Function-test the safety devices, remove tools and record before returning to service"]],
  ["mobilise", /\b(de)?mobili[sz]/i, [
    "Plan the sequence, vehicle routes, laydown areas and welfare before plant and people arrive or leave",
    "Induct the crew and check plant certificates and driver competence",
    "Load, unload and position with a banksman and barriers, keeping pedestrians separate",
    "Leave the area clean, services made safe and the handover recorded"]],
  ["excavate", /excavat|trench|\bdig|shoring|earthwork/i, [
    "Mark buried services from drawings and a locator survey and expose them by hand digging",
    "Set out the line, width and depth from the drawing and fence the area off",
    "Break the surface and dig in stages from outside the trench, checking the level against the drawing",
    "Place spoil and plant back from the edge; OSHA 1926.651 requires at least 0.6 m (2 ft)",
    "Install the support, batter or bench as each stage is opened; OSHA 1926.652 requires a protective system from 1.5 m (5 ft) unless the ground is stable rock",
    "Provide a ladder or ramp within 7.5 m of every worker in trenches 1.2 m or deeper and keep surface water out",
    "Trim the bottom to level, remove soft spots and have the formation accepted",
    "Have a competent person inspect at the start of each shift and after rain, vibration or a change, and record it"]],
  ["backfill", /backfill|compact/i, [
    "Inspect, test and accept the installed work before it is covered",
    "Remove standing water, debris and unsuitable material from the excavation",
    "Place bedding and surround by hand or with light plant until the pipe, cable or structure is protected",
    "Install warning tape or markers above buried services",
    "Place the fill evenly on both sides in layers of the specified thickness and compact each layer",
    "Remove supports progressively from the bottom as the fill comes up, from a safe position",
    "Test the compaction at the frequency in the specification and rework any layer that fails",
    "Reinstate the surface and leave the area level and clear"]],
  ["concrete", /concret|\bpour|formwork|rebar|reinforcement|shotcret|grout|cure and strike|screed/i, [
    "Check formwork, props, reinforcement, cover, inserts and access platforms against the drawing and sign the pre-pour check",
    "Clean out and wet the forms or apply release agent, and agree the pour sequence, rate and joint positions",
    "Confirm the mix, delivery ticket, time since batching and consistence for each load and take the test samples",
    "Position the truck and pump with a signaller and prime the line away from people",
    "Discharge close to the final position and place in even layers, without heaping or overloading the formwork",
    "Compact each layer with the vibrator inserted vertically into the layer below; do not use it to move concrete",
    "Watch the formwork and supports during the pour and stop if they move",
    "Finish to level, then protect and cure as specified",
    "Strike the formwork only after the engineer confirms that the required strength has been reached"]],
  ["stripout", /strip[ -]?out|soft strip/i, [
    "Confirm that services in the area are dead and that the hazardous-material survey covers every item to be removed",
    "Mark the walls, columns and bracing that must not be cut or removed at this stage",
    "Remove loose items, fittings, glass and ceilings first, one room or bay at a time",
    "Take out non-load-bearing parts by hand or with light tools and wet the work to hold dust down",
    "Stop and report any hidden service, suspect material or unexpected load-bearing part",
    "Sort the material at source and clear it before floors or routes are overloaded",
    "Inspect the stripped area with the supervisor and record it as ready for structural work"]],
  ["demolish", /\bbreak(ing)? out\b|demoli|dismantl|\bstrike\b/i, [
    "Confirm that services are dead and that the hazardous-material survey covers the area",
    "Check the stability of the structure or assembly and install the temporary supports shown in the approved sequence",
    "Set the drop zone for the height of the structure, clear people from it and post a watch at the access points",
    "Start the dust suppression and place the plant on a platform that can carry it, outside the possible collapse zone",
    "Remove roof or upper parts first, then floors, walls and frame level by level, in the reverse order of construction unless the approved sequence says otherwise",
    "Free each part completely before it is moved, and cut structural members only when they are supported or held",
    "Lower or lift down each part under control; do not throw or drop material outside an enclosed chute",
    "Clear and sort debris as the work goes on so that floors and platforms are not overloaded",
    "Leave the remaining structure stable and barricaded at every break and at the end of the shift"]],
  ["erect", /\b(change|replace) (the )?(valve )?actuator|\bplant(ing)? (the )?trees?|\berect(?!ion (sequence|plan))|\binstall|assembl|position (steel|spools|members)|\bfit-?up|\bfit\b(?! and inflate)|\bset members|fix panels|lay\b|laying|mount/i, [
    "Check the materials and components against the drawing or specification and set damaged items aside",
    "Set out the position, line and level from the approved reference points and have them checked",
    "Prepare the bases, supports or fixing points and clean the contact surfaces",
    "Bring the components to the work point in installation order without overloading platforms or floors",
    "Place each component on its marks and secure it temporarily before it is released",
    "Check line, level and plumb against the drawing, adjust with shims, jacks or bracing and check again",
    "Complete the permanent fixing in the specified order and keep temporary supports until the engineer or supervisor releases them",
    "Inspect and record the completed section before the next section starts"]],
  ["breakopen", /\bbreak (the|a|open)|\bopen (the|up)|remove (the )?(old|gasket|flange|valve|cover|pump)|disconnect|hot tap/i, [
    "Confirm at the work point that this is the correct item and that the isolation is still in force",
    "Support the pipe, valve or cover so that it cannot spring or drop when the joint is opened",
    "Place drip trays, barriers and the gas detector and stand to the side, clear of the line of fire",
    "Loosen the fixings furthest from you first and only partly, so that trapped pressure or liquid releases away from you",
    "Break the seal with a flange spreader or wedge while the remaining bolts still hold the joint",
    "Stop and re-secure if there is any unexpected release; continue only after the isolation is proved again",
    "Remove the item with the planned lifting or handling aid",
    "Blank or cover open ends, clean the faces and inspect them for scratches, corrosion and flatness"]],
  ["bolt", /torque|tension|\bbolt|gasket|flange|reassembl|reinstall/i, [
    "Verify the type, size, rating and condition of gaskets, bolts and nuts against the specification",
    "Clean the faces and threads, lubricate the threads and nut faces with the specified product and number the bolts",
    "Align the joint without forcing it, centre a new gasket and insert the fixings by hand",
    "Set the calibrated tool to the value in the bolting procedure",
    "Tighten in a cross pattern in stages; ASME PCC-1 practice is 20-30%, then 50-70%, then 100% of the target value",
    "Make a final circular pass at 100% until no nut turns and check that the gap is even all round",
    "Keep hands clear of pinch points and the reaction arm throughout",
    "Mark and tag the joint and record the tool number, value applied and name of the person who did the work"]],
  ["test", /\btest(?! the water|s in the lab)|commission|energi[sz]e|start-?up|trial run|leak check|\bpressuri[sz]e|raise pressure|verify operation/i, [
    "Check that the approved test procedure, limits and acceptance criteria are at the work point",
    "Walk the system against the test drawing: valves, blanks, supports, vents and items to be removed or isolated",
    "Check the calibration of instruments and the settings of relief or trip devices",
    "Clear and barricade the test area; only named people stay at the test point",
    "Bring the system up in stages and hold and check at each stage",
    "Hold at the test value for the time in the procedure; for process piping ASME B31.3 requires at least 10 minutes before the joints are examined",
    "Examine every joint or function and do not adjust or tighten anything while the system is under pressure or energised",
    "Record the results and compare them with the acceptance criteria",
    "Reduce, vent, drain or switch off in a controlled way and remove the temporary test equipment"]],
  ["electrical", /electric|\bmegger|cable|circuit|switch|panel|earthing|wiring|joint(ing)? /i, [
    "Confirm the circuit identity from the drawing, the label and a test at the work point",
    "Apply the five safety rules of EN 50110-1: disconnect, secure against reconnection, prove dead, earth where required and protect against adjacent live parts",
    "Lay out cables and equipment to the drawing with the required bending radius, support spacing and separation",
    "Strip, terminate and mark each conductor with the correct tool and connector",
    "Tighten terminals to the manufacturer's torque and mark them",
    "Close unused openings, refit covers and check labels and phase or polarity markings",
    "Carry out continuity, insulation resistance, polarity and earth tests in line with IEC 60364-6 or the project procedure",
    "Remove earths and tools and get the authorised person's release before the supply is restored"]],
  ["height", /height|scaffold|\broof|ladder|mewp|harness|facade|sheeting/i, [
    "Check the inspection tag of the scaffold, MEWP or ladder and the wind limit before use",
    "Close off the area below and post signs",
    "Fit guardrails, nets or covers first; clip on to the approved anchor where a fall is still possible",
    "Climb by the ladder or stair with both hands free",
    "Raise tools and materials in bags or by hoist, with tools tethered, and keep the platform load within its class",
    "Work only from the protected platform; do not climb on guardrails or overreach",
    "Remove tools, loose material and waste from the platform at every break",
    "Come down and make the platform safe if wind, rain or lightning exceeds the limits on the permit"]],
  ["paint", /paint|coat|blast|primer|waterproof|membrane|insulat|clad|adhesive|resin/i, [
    "Check the product data and safety data sheets and the batch and expiry dates",
    "Mask or screen the surrounding area and start the ventilation or extraction",
    "Remove oil, salts, rust and loose material and prepare the surface to the grade specified (ISO 8501-1 for steel)",
    "Remove dust and have the cleanliness and profile accepted before the surface can deteriorate",
    "Check air and surface temperature, humidity and dew point; for steel the surface is normally kept at least 3 °C above the dew point",
    "Mix only the quantity that can be used within its pot life, in the ratio on the data sheet",
    "Stripe-coat edges, welds and corners, then apply each layer to the specified wet thickness",
    "Keep to the overcoating interval and keep ignition sources away while vapour is present",
    "Measure the dry thickness, inspect for defects, repair them and protect the work until it has cured"]],
  ["cutgrind", /\bcut|grind|drill|saw\b|core\b|machining|crush|break out|chip/i, [
    "Check the tool, guard, disc or bit rating, cable and dead-man switch before use",
    "Scan for hidden services and mark the cutting or drilling line",
    "Clamp or support the workpiece and the offcut so that neither can move or fall when it is cut through",
    "Set up water suppression or extraction and keep other people outside the debris zone",
    "Start with a shallow guide cut or pilot hole, then cut in passes without forcing the tool",
    "Stop the tool fully before putting it down, and disconnect it before a disc or bit is changed",
    "Check the size and position against the drawing",
    "Deburr, clean up and collect the slurry, dust or offcuts"]],
  ["transfer", /transfer|decant|dosing|\bdose\b|unload(ing)? (the )?(chem|tank|fuel)|refuel|\bfill(?!(s|ing|ed)? (in|out)\b)/i, [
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
  ["load", /\bload(ing)?\b(?! chart)|\bunpack|\bforklift\b|\bmove (the )?(office )?(furniture|crates|pallets|materials|equipment)|unload|cargo|\bcarry\b(?! out)|stack|\bstore|transport|haul|deliver|manual handling|pick up/i, [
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
    "Photograph or mark parts and connections before removal so that they go back in the same position",
    "Drain or relieve what is needed and support heavy parts before the fixings are removed",
    "Remove the worn or defective part with the correct tool or puller",
    "Clean and measure the seating, housing and adjacent parts and record wear against the manufacturer's limits",
    "Fit the approved replacement to the manufacturer's instructions, with new seals and the specified lubricant",
    "Align, tighten and set clearances to the values in the manual",
    "Turn by hand or function-check, then refit the guards before the equipment is returned"]],
  ["closeout", /clos(e|ing)|hand[ -]?(over|back)|reinstat|clear (up|away|the)|complete|\bfinish|demobil|restor|return to|records?\b|report|photo|remove (barriers|containment|signs|equipment|locks|waste|debris|the traffic)|de-isolat/i, [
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
  ["plan", /\bplan(?!t)|review|brief|toolbox|permit|scope|identify|schedule|notif|agree/i, [
    "Review the scope, drawings and risk assessment and visit the work location",
    "Confirm that the crew, equipment and materials match this method statement",
    "Obtain the permits and certificates and check their dates, limits and work location",
    "Agree interfaces and timing with the area authority and neighbouring crews",
    "Hold the briefing at the work location: sequence, roles, hold points, stop-work and emergency actions",
    "Ask crew members to repeat back the critical points, then have everyone sign the briefing record"]]
];
// What must be true before a step counts as complete.
export const ACCEPTANCE = {
  isolate: "All points on the certificate locked and tagged, zero energy proved at the work point, second-person check signed",
  gastest: "All readings within the permit limits, recorded with time and name",
  confined: "Everyone logged out, tools counted, space ready to close",
  lift: "Load stable in its final position, rigging released on the signaller's instruction, no damage",
  weld: "Welds visually accepted to the level in the specification (for example ISO 5817), required NDT passed, no hot spots left",
  slungload: "Load seated in its final position, undamaged, slings released and no person under the load at any time",
  purge: "Target oxygen level reached and recorded, valves tagged, vent area made safe",
  dewater: "Excavation dry and stable, discharge clean and at the agreed point",
  prune: "Cuts clean, no hanging branches, area cleared",
  asphalt: "Levels, joints and compaction to the specification",
  insulation: "Full thickness, no gaps, cladding sealed and test points accessible",
  lubricate: "Correct grade and quantity applied, no leaks, guards refitted",
  barrier: "Exclusion zone complete, signed and understood by everyone on site",
  scaffold: "Scaffold inspected and tagged by a competent person",
  handover: "Acceptance signed, records handed over, open items listed",
  cableremove: "Cable removed, ends made safe, records updated",
  boxup: "Space confirmed clear, cover sealed, entry permit closed",
  sweep: "Area clean, waste segregated and labelled",
  jacking: "Vehicle safely on its wheels, nuts at the specified torque",
  battery: "Battery charged, area ventilated, record made",
  ropesplice: "Splice proof tested, tagged and recorded",
  finishes: "Line, level and fixings to the specification, no damage",
  setout: "Lines and levels checked and accepted",
  brickwork: "Line, plumb and joints within tolerance",
  radiography: "Source accounted for, area surveyed, results and doses recorded",
  flush: "Line clean to the criterion, depressurised and reinstated",
  balancing: "Readings within limits and recorded",
  fireproofing: "Specified thickness achieved and recorded",
  spading: "Spade position tagged, joint leak-free and register updated",
  pigging: "Pig received, trap closed and leak-free",
  tiein: "Joint inspected, tested and recorded",
  refrigerant: "Charge correct, no leaks, quantities recorded",
  unblock: "Free flow confirmed, covers closed",
  fumigate: "Area ventilated, re-entry confirmed, application recorded",
  service: "Safety devices tested and the service recorded",
  mobilise: "Site set up or cleared as planned and recorded",
  excavate: "Line, level and width to the drawing, sides supported, formation accepted by a competent person",
  backfill: "Compaction results meet the specification, services marked and recorded, surface level",
  concrete: "Pour complete without cold joints, levels within tolerance, samples taken, curing in place",
  stripout: "Area clear to structure, no suspect material or live service left, supervisor's release for structural work",
  demolish: "Planned section down to the agreed level, remaining structure stable, debris cleared from floors and routes",
  erect: "Position, line and level within the drawing tolerance, permanent fixings complete, temporary supports released",
  breakopen: "Joint open with no trapped pressure or product, open ends covered, faces inspected",
  bolt: "All fixings at the specified value on the final pass, gap even, joint tagged and recorded",
  test: "Result meets the acceptance criteria in the approved procedure, record signed by the witness",
  electrical: "All test results within the limits of the standard or project procedure, labels and covers in place",
  height: "Work complete, platform clear of tools and material, area below reopened by the supervisor",
  paint: "Dry thickness and appearance meet the specification, defects repaired, readings recorded",
  cutgrind: "Dimensions to the drawing, edges safe, dust and offcuts removed",
  transfer: "Quantity confirmed, no leaks, hoses drained and capped, container labelled",
  sample: "Correct number of sealed, labelled samples with complete records",
  load: "Load placed within rated limits, stable and undamaged, route clear",
  drive: "Machine parked safely, defects reported, record complete",
  clean: "Surface meets the agreed cleanliness standard, residues contained and labelled",
  inspect: "Every item on the checklist covered, findings graded, owners and dates agreed",
  repair: "Clearances and function within the manufacturer's limits, guards refitted",
  closeout: "Area accepted by its owner, permits closed, records handed over",
  setup: "Set-up accepted by the supervisor against the checklist, unauthorised access prevented",
  plan: "Permits, people, equipment and documents confirmed; every crew member has signed the briefing record"
};
const SUPPORT = new Set(["plan", "setup", "inspect", "closeout"]);
// Picks at most two operations a step describes, in the order in which they appear in its text.
export function activitiesFor(stepText, methodText = "") {
  const tidy = t => String(t || "").replace(/\b(hot work|confined space( entry)?|work[- ]at[- ]height|excavation|lifting|electrical( work)?|entry)\s+(permit|certificate)/gi, "permit").replace(/\b(welding|lifting|cutting|test|access|electrical|blasting|painting|handling) (equipment|gear|set|kit|aids?|plan|procedure|zone|area)/gi, "$2");
  const find = t => ACTIVITIES.map(([id, re, acts]) => { const m = re.exec(t); return m ? { id, at: m.index, acts } : null; }).filter(Boolean).sort((a, b) => a.at - b.at);
  const text = tidy(english(stepText));
  let own = find(text);
  if (own.some(k => k.id === "slungload")) own = own.filter(k => !["excavate", "lift", "rigging"].includes(k.id));
  if (own.some(k => k.id === "insulation")) own = own.filter(k => k.id !== "paint");
  if (own.some(k => k.id === "asphalt")) own = own.filter(k => k.id !== "erect" && k.id !== "paint");
  if (own.some(k => k.id === "purge" || k.id === "dewater" || k.id === "prune")) own = own.filter(k => !["excavate", "cutgrind", "erect"].includes(k.id));
  if (own.some(k => ["barrier", "scaffold", "handover", "cableremove", "boxup"].includes(k.id))) own = own.filter(k => ["barrier", "scaffold", "handover", "cableremove", "boxup"].includes(k.id));
  if (/\b(measure|test)\w*\b.{0,30}insulation|insulation resistance/i.test(text)) own = own.filter(k => k.id !== "insulation" && k.id !== "paint");
  if (/\b(lay|pull|route)\w*\b.{0,20}cable|cable.{0,10}\blay/i.test(text)) own = own.filter(k => k.id !== "erect");
  if (/gas test|gas monitor/i.test(text)) own = own.filter(k => k.id !== "inspect");
  if (own.some(k => k.id === "service")) own = own.filter(k => k.id === "service");
  if (own.some(k => k.id === "weld")) own = own.filter(k => k.id !== "cutgrind");
  if (own.some(k => k.id === "breakopen")) own = own.filter(k => k.id !== "repair");
  // A step that opens with planning, set-up, inspection or close-out words describes that, whatever else it mentions.
  if (/^\s*(plan|review|prepare|obtain|brief|identify|agree|schedule|notify|survey|set[ -]?up)\b/i.test(text)) own = own.filter(k => SUPPORT.has(k.id) || k.id === "isolate" || k.id === "gastest");
  else if (/^\s*(inspect|check|examine|close|complete|hand|clear|remove (equipment|tools|barriers|containment))\b/i.test(text)) own = own.filter(k => SUPPORT.has(k.id) || ["clean", "test", "repair"].includes(k.id));
  if (/^\s*return\b.*\breview\b/i.test(text)) own = find("close records").slice(0, 1);
  if (/^\s*prepare the surface/i.test(text)) own = find("paint preparation").slice(0, 1);
  if (own[0]?.id === "closeout") own = own.filter(k => k.id !== "plan" && k.id !== "setup");
  if (!own.length) own = find(tidy(methodText)).slice(0, 1);
  if (own.length > 2) { const op = own.filter(k => !SUPPORT.has(k.id)), sup = own.filter(k => SUPPORT.has(k.id)); own = (op.length >= 2 ? op.slice(0, 2) : [...op, ...sup].slice(0, 2)).sort((a, b) => a.at - b.at); }
  return own;
}
