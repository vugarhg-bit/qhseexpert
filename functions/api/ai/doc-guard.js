// Protects every generated document from errors that one part of the text cannot see in another part.
// 1. planPrompt: one method and the state of the plant at every stage, agreed before the stages are written.
// 2. reviewPrompt + applyReview: a second reading that looks for contradictions and corrects single actions.
// 3. checkDocument + cleanText: rules in code. They do not depend on a model and run for every plan.
import { checkState, newStateChanges, covers, TAG_NAMES } from "./work-state.js";
const str = v => typeof v === "string" ? v.trim() : "", list = v => Array.isArray(v) ? v : [];
const S = { type: "string" }, L = { type: "array", items: S }, obj = p => ({ type: "object", additionalProperties: false, required: Object.keys(p), properties: p });

export const ERROR_CLASSES = "TYPICAL ERRORS TO PREVENT: "
  + "(1) Order: an action needs a condition that an earlier action has removed or a later one creates. "
  + "(2) State of the plant: isolation, atmosphere (air or inert), pressure, temperature, energy, level or temporary support differ from the state left by the stage before. Air reaches pyrophoric or self-heating material, or isolation blinds are removed while air is still inside a system that goes back to hydrocarbon service. "
  + "(3) Entry, opening, energising or loading before the test, proof or release that allows it. "
  + "(4) Irreversible action (cover, pour, backfill, cut, energise, close) before the inspection or hold point. "
  + "(5) Support, hook, brake, props, guys or lashings released before the load or structure is secured by other means. "
  + "(6) Locks, blinds or guards removed before people, tools and work are clear, or the same item removed twice or never. "
  + "(7) Incompatible substances or media: water on hot, reactive or energised items, oxygen for testing or ventilation, chlorine with acid, water poured into acid, copper alloys with ammonia. "
  + "(8) The summary, the stages, the equipment list and the limits describe different methods, numbers, media or equipment. "
  + "(9) People: more roles at the same time than the crew has, a watch, attendant or signaller with a second task, one person alone where two are needed, rescuers without protection. "
  + "(10) Hold point missing at a critical change of state, placed after the action it controls, or released by the person who did the work. "
  + "(11) A limit weaker than the law or the well-known standard, or a number without a source. "
  + "(12) Invented site facts, names, certificates, standards or clause numbers. "
  + "(13) No action for a failed test, alarm, loss of supply, weather or an interrupted shift. "
  + "(14) Release of product, water or waste to soil, drain or air without a route. ";

// ---- 1. Plan before writing ----
export const PLAN_SCHEMA = obj({
  chosen_method: S, alternative: S, media: S, crew: S,
  stages: { type: "array", items: obj({ stage: S, state_at_start: S, state_at_end: S, isolation: S, atmosphere_and_pressure: S, support_and_stability: S, people: S, key_actions: L, not_allowed: L, hold_point: S }) },
  fixed_values: { type: "array", items: obj({ name: S, value: S, source: S }) }
});
export const planPrompt = (kind, baseline, limits) => " PLAN TASK: do not write the document. Decide the frame that all parts of this " + kind + " must follow, because the stages are written separately and cannot see each other. "
  + "chosen_method: one method for the whole job, in two sentences. alternative: the method that is not used and why. media: what is used for purging, testing, cleaning and cooling. crew: roles by stage inside the supplied crew size and what must come from outside. "
  + "stages: exactly the supplied steps in the supplied order, with their exact names. For each one give the state of the plant or structure when it starts and when it ends; the start of a stage equals the end of the stage before. isolation: what is locked, blinded or open in this stage and the action that changes it. atmosphere_and_pressure: air, inert, wet, pressurised or empty, and the reason. support_and_stability: temporary supports and when they may be released. key_actions: 4 to 8 actions in order. not_allowed: actions that would be dangerous or belong to another stage. hold_point: what is proved before the critical change of state and who releases it (never the person who did the work). "
  + "fixed_values: every number that is used in more than one place, with its source; use the reviewed limits below and do not weaken them. Keep every text short. " + ERROR_CLASSES
  + (limits ? " REVIEWED LIMITS: " + limits : "") + (baseline ? " REVIEWED BASELINE OF THE STAGES (its order was checked by a specialist; change it only for a stated reason): " + baseline : "");
export function readPlan(text, steps) {
  // A model sometimes returns a list as text, joins two stages or changes a name; the frame is still useful when most stages are found.
  const open = v => { if (typeof v === "string") try { return JSON.parse(v); } catch { return v; } return v; };
  try {
    const p = open(text || "{}"), stages = list(open(p.stages)).filter(s => s && typeof s === "object"), name = s => str(s.stage).toLowerCase().replace(/^(stage|step)?\s*\d+\s*[.):-]*\s*/, "").replace(/[^a-z0-9\u0400-\u04ff]+/g, " ").trim(), free = new Set(stages.keys());
    if (!stages.length || !(str(p.chosen_method) || stages.some(s => list(open(s.key_actions)).length))) return null;
    const take = i => { free.delete(i); return stages[i]; }, found = steps.map(() => null);
    steps.forEach((st, k) => { const i = [...free].find(i => name(stages[i]) === name({ stage: st })); if (i !== undefined) found[k] = take(i); });
    if (stages.length === steps.length) steps.forEach((_, k) => { if (!found[k] && free.has(k)) found[k] = take(k); });
    else steps.forEach((st, k) => { if (found[k]) return; const best = [...free].map(i => [covers(name(stages[i]), st), i]).sort((a, b) => b[0] - a[0])[0]; if (best?.[0] >= 0.5) found[k] = take(best[1]); });
    if (found.filter(Boolean).length < Math.ceil(steps.length * 0.6)) return null;
    return { ...p, chosen_method: str(p.chosen_method), fixed_values: list(open(p.fixed_values)), stages: found.map((s, k) => s ? { ...s, stage: steps[k], key_actions: list(open(s.key_actions)), not_allowed: list(open(s.not_allowed)) } : { stage: steps[k], state_at_start: "as the stage before leaves it", state_at_end: "as the next stage needs it" }) };
  } catch { return null; }
}
export const planNote = (p, i = -1) => p ? " BINDING PLAN: the text below is agreed for the whole document. Use this method, these media, values, roles and states only. " + (i >= 0 ? "You write stage " + (i + 1) + ". It starts in its state_at_start and ends in its state_at_end. Do not do work of another stage, do not undo a state that a later stage needs, and do not name another method. " : "") + "Do not mention the plan. PLAN: " + JSON.stringify(p) : "";
export const WRITING = " Write short: one instruction per action, not more than 40 words, no comparison of methods inside a stage, no field names of the data schema, no remarks about this instruction. ";

// ---- 2. Review after writing ----
const splitActions = m => { const a = str(m).split(/\n+/).map(x => x.trim()).filter(Boolean); const out = []; for (const l of a) /^\d{1,2}[.)]\s/.test(l) || !out.length ? out.push(l.replace(/^\d{1,2}[.)]\s*/, "")) : out[out.length - 1] += " " + l; return out; };
const joinActions = a => a.map((x, i) => (i + 1) + ". " + x).join("\n");
export const actionsOf = splitActions, methodOf = joinActions;
// A stage written by the strong model over a reviewed stage: every action says which reviewed action it details.
export const LOCKED_ACTIONS = { type: "array", items: obj({ base: { type: "integer" }, text: S, changes: { type: "array", items: { type: "string", enum: TAG_NAMES } } }) };
export const lockPrompt = reviewed => " LOCKED ORDER: the actions below were checked by a specialist and their order is fixed. Return actions instead of method. Detail every reviewed action in the given order; one reviewed action may become several actions with the same base. base = number of the reviewed action; 0 = an action that you add for detail, a check, a record or a failed result. Add only what the crew really needs: at most 4 own actions, and at most 14 actions in the stage. An added action must not open, enter, energise, pressurise, let air in, remove isolation, release a support, dig or pour. If you think that the reviewed order is wrong, keep it and write the reason in objection; otherwise leave objection empty. changes = only the states that this action really changes; an empty list is normal. REVIEWED ACTIONS: " + reviewed.map((r, i) => (i + 1) + ". " + r).join(" ");
export const REVIEW_MS_SCHEMA = obj({
  findings: { type: "array", items: obj({ stage: { type: "integer" }, action: { type: "integer" }, severity: { type: "string", enum: ["critical", "major", "minor"] }, problem: S, change: { type: "string", enum: ["replace", "delete", "insert_after", "acceptance", "add_hold_point", "replace_summary"] }, text: S }) },
  open_points: L
});
export const reviewMsPrompt = " REVIEW TASK: you are an independent senior engineer who did not write this method statement. Read all stages as one sequence and follow the state of the plant, the energy, the atmosphere, the supports and the people from the first action to the last. Compare the summary, limits, equipment and roles with the stages. " + ERROR_CLASSES
  + " Return only real errors, not matters of taste; an empty list is a correct answer. For each one give the stage number (from 1; 0 for the summary), the action number, the severity (critical: could kill, injure, cause a fire or a release; major: the work would fail or be rejected; minor: wording) and one change that corrects it: replace = new full text of that action; delete = remove the action (text empty); insert_after = new action after that number (0 = at the start); acceptance = new acceptance text of the stage; add_hold_point = one more hold point; replace_summary = new activity summary. If an action is in the wrong stage, delete it there and insert it in the right one. All changes together must give one consistent sequence. Actions marked [reviewed] were checked by a specialist: correct their wording or values when needed, but do not delete or move them; if you doubt their order, write it in open_points. Actions marked [added] come from the writer and need the closest look. Texts have no number and no mark in front and keep the style of the document. open_points: questions only the site can answer, not more than 3. Never invent site facts.";
export const reviewMsInput = (doc, facts, plan, hints) => JSON.stringify({ supplied_facts: facts, agreed_plan: plan, automatic_warnings: hints, summary: doc.activity_summary, responsibilities: doc.responsibilities, limits: doc.technical_requirements, equipment: list(doc.equipment_schedule).map(e => e.item + " | stages " + e.used_in_steps), stages: list(doc.work_sequence).map((s, i) => ({ stage: i + 1, name: s.step, responsible: s.responsible_role, actions: splitActions(s.method).map((a, n) => (n + 1) + ". " + (s._trace ? s._trace[n]?.base ? "[reviewed] " : "[added] " : "") + a), acceptance: s.acceptance, hold_points: s.hold_points })) });
export function applyMsReview(doc, review) {
  const seq = list(doc.work_sequence), acts = seq.map(s => splitActions(s.method)), size = acts.map(a => a.length), ins = {}, done = [], kept = [];
  for (const f of list(review?.findings)) {
    const i = f.stage - 1, n = f.action, t = str(f.text).replace(/^\d{1,2}[.)]\s*/, "").replace(/^\[(reviewed|added)\]\s*/i, "");
    if (f.change === "replace_summary") { if (t.length > 80) { doc.activity_summary = t; done.push(f); } continue; }
    if (!seq[i]) continue;
    if (f.change === "acceptance") { if (t.length > 20) { seq[i].acceptance = t; done.push(f); } continue; }
    if (f.change === "add_hold_point") { if (t.length > 15) { seq[i].hold_points = [...list(seq[i].hold_points), t]; done.push(f); } continue; }
    if (f.change === "insert_after" && n >= 0 && n <= size[i] && t.length > 10) { (ins[i + ":" + n] ??= []).push(t); done.push(f); continue; }
    if (!(n >= 1 && n <= size[i])) continue;
    if (f.change === "replace" && t.length > 10) { acts[i][n - 1] = t; done.push(f); }
    // A reviewed action is never removed by the model; its doubt is shown to the user.
    const tr = seq[i]._trace, b = tr?.[n - 1]?.base;
    if (f.change === "delete" && b && tr.filter((x, k) => x.base === b && acts[i][k]).length < 2) { kept.push("Stage " + f.stage + ": the second reading doubts the reviewed action \"" + acts[i][n - 1].slice(0, 120) + "\". " + str(f.problem)); continue; }
    // A stage never loses so many actions that nothing useful is left.
    if (f.change === "delete" && acts[i].filter(Boolean).length + (Object.keys(ins).filter(k => k.startsWith(i + ":")).length) > 3) { acts[i][n - 1] = ""; done.push(f); }
  }
  seq.forEach((s, i) => { const out = [], tr = []; const add = (t, x) => { out.push(t); tr.push(x); }; for (const t of ins[i + ":0"] || []) add(t, { base: 0, tags: [] }); for (let n = 1; n <= size[i]; n++) { if (acts[i][n - 1]) add(acts[i][n - 1], s._trace?.[n - 1] || { base: 0, tags: [] }); for (const t of ins[i + ":" + n] || []) add(t, { base: 0, tags: [] }); } s.method = joinActions(out); if (s._trace) s._trace = tr; });
  done.kept = kept;
  return done;
}
export const reviewRaSchema = row => obj({
  findings: { type: "array", items: obj({ row: { type: "integer" }, severity: { type: "string", enum: ["critical", "major", "minor"] }, problem: S, change: { type: "string", enum: ["replace_controls", "delete_row"] }, controls: L }) },
  missing_hazards: { type: "array", items: row }
});
export const reviewRaPrompt = " REVIEW TASK: you are an independent senior risk assessor who did not write this register. Read all rows as one document in the order of the work steps. Look for: a control that is itself dangerous or cannot work in that step; controls in different rows that contradict each other or the state of the plant; a control that comes after the hazard; a fatal hazard controlled only by training, supervision or PPE; severity lowered without a reason; a rating that does not fit the described consequence; the same hazard twice in one step; a fatal hazard of this work that is missing. " + ERROR_CLASSES
  + " Return only real errors; empty lists are a correct answer. replace_controls: the full corrected list for the row, each control starting with its type (Elimination:, Substitution:, Engineering:, Administrative:, PPE:). delete_row: only for a true duplicate or a hazard that cannot occur; never for a row with locked true, which is a reviewed fatal hazard. missing_hazards: not more than 4 full rows, with work_step as the exact step text. Never invent site facts.";
export const reviewRaInput = (doc, facts, hints) => JSON.stringify({ supplied_facts: facts, automatic_warnings: hints, steps: list(doc.work_steps).map(x => x.step), rows: list(doc.hazard_scenarios).map((r, i) => ({ row: i + 1, ...(r._fatal ? { locked: true } : {}), step: r.work_step, category: r.hazard_category, source: r.hazard_source, what_happens: r.exposure_mechanism, consequences: r.potential_consequences, initial: r.initial_risk, controls: r.additional_controls, residual: r.residual_risk })) });
export function applyRaReview(doc, review) {
  const rows = list(doc.hazard_scenarios), drop = new Set(), done = [], kept = [], steps = list(doc.work_steps).map(x => x.step);
  for (const f of list(review?.findings)) {
    const r = rows[f.row - 1]; if (!r) continue;
    if (f.change === "replace_controls" && list(f.controls).filter(x => str(x).length > 8).length >= 2) { r.additional_controls = f.controls.filter(x => str(x)); done.push(f); }
    // The reader finds a severity that was lowered without a reason: the residual severity goes back to the initial one.
    if (/severity/i.test(str(f.problem)) && /(lower|reduc)/i.test(str(f.problem)) && Number(r.residual_severity) < Number(r.initial_severity)) { r.residual_severity = r.initial_severity; r._rated = true; }
    // A fatal hazard of the reviewed library is not deleted; the doubt is shown to the user.
    if (f.change === "delete_row" && r._fatal) { kept.push("Second reading on a reviewed fatal hazard (" + str(r.hazard_source).slice(0, 100) + "): " + str(f.problem)); continue; }
    if (f.change === "delete_row" && rows.filter((x, i) => x.work_step === r.work_step && !drop.has(i)).length > 3) { drop.add(f.row - 1); done.push(f); }
  }
  doc.hazard_scenarios = rows.filter((_, i) => !drop.has(i));
  for (const r of list(review?.missing_hazards).slice(0, 4)) if (steps.includes(r.work_step) && str(r.hazard_source) && list(r.additional_controls).length) { doc.hazard_scenarios.push(r); done.push({ severity: "major", problem: "Missing hazard: " + r.hazard_source, change: "add_row" }); }
  doc.hazard_scenarios.sort((a, b) => steps.indexOf(a.work_step) - steps.indexOf(b.work_step));
  done.kept = kept;
  return done;
}

// ---- 3. Rules in code ----
// Reviewed hold points stay in the stage even when the writer left them out.
export const lockHold = (points, reviewed) => { const isHold = h => /\bhold\b/i.test(h) && !/no formal hold/i.test(h), p = list(points), r = list(reviewed).filter(isHold); return r.length && !p.some(isHold) ? [...r, ...p.filter(x => !/no formal hold/i.test(x))] : p; };
// Order rules: "then" may not happen before the first "first". need: the rule applies only when the text or task fits.
const NOT = /^(do not|never|no |not |don['’]t|nobody|without|stop|if |only |keep |confirm|check that|verify that|plan|agree|brief|review|prepare|request|obtain|get |discuss|hold (a|the)|calculate|choose|compare)/i;
const ORDER = [
  { id: "gas_test_entry", need: /confined|vessel|tank|manhole|sewer|reactor|inert/i, first: /(gas[- ]?test|test\b.{0,40}\b(air|atmosphere|oxygen|gas)|measure\b.{0,30}\b(gas|oxygen|atmosphere)|gas (check|reading|measurement))/i, then: /^(the )?(entrants?|entry team|crew|workers?|one person)?\s*enters?\b(?!.{0,30}\b(value|data|number|result|record|in the log|repair|point|name))/i, msg: "a person enters before the atmosphere is tested" },
  { id: "isolate_open", need: /isolat|loto|lock/i, first: /(isolat|lock(ed)? (off|out|and)|\bblinds?\b|zero energy|depressur|prove dead|pump(ed)? down|\bspades?\b|\block\b)/i, then: /^(open|break|loosen|dismantle|remove|unbolt|disconnect)\b.{0,30}\b(flange|joint|pump|valve(?! core)|(?<!or )cover|casing|pipe ?work|line|manway|motor|terminal)s?\b/i, msg: "equipment is opened before it is isolated and proved safe" },
  { id: "pyro_air", need: /pyrophoric|spent catalyst|self-heating catalyst/i, first: /(vacuum (out|or|the|extraction)|dump\b.{0,40}\b(bin|catalyst)|gravity dump|unload\b.{0,30}\bcatalyst|bed (is )?empty|start the (gravity )?dump|residual removal)/i, then: /(replace the nitrogen|nitrogen (atmosphere|supply).{0,30}(replaced|blinded)|(introduce|admit|ventilate with|fill with).{0,30}\bair\b|breathable air by)/i, msg: "air is let in before the self-heating material is removed" },
  { id: "blinds_purge", need: /hydrocarbon|flammable|reactor|gas|hydrogen/i, first: /(displace air|purge\b.{0,60}\b(nitrogen|oxygen limit|inert)|inert(ed|ing)? .{0,30}\bnitrogen)/i, then: /^(reinstate .{0,80}\b)?(remove|swing|turn)\b.{0,30}\b(isolation )?(blinds?|spades?)\b/i, sameStage: true, msg: "isolation blinds are removed before the air inside is displaced" },
  { id: "services_dig", need: /excavat|trench|dig|pile|post hole/i, first: /(locat\w*|scan\w*|trial (hole|pit)s?|find|found)\b.{0,50}\b(service|cable|pipe|utilit)|service drawing|services? (are )?(marked|exposed|located)|(survey|check|expose|mark)\b.{0,40}\bservices?/i, then: /^(excavate|dig|drive (the )?(pile|rod)|auger|break ground(?! slab)|strip)\b/i, msg: "digging starts before buried services are located" },
  { id: "support_entry", need: /trench|excavat/i, first: /(trench box|shor(e|ing)|support(ed|s)?\b|batter|bench|slope)/i, then: /^(workers |crew |pipelayers? )?enter (the )?(trench|excavation|pit)/i, msg: "people enter the excavation before its sides are supported" },
  { id: "inspect_pour", need: /concrete|reinforc|formwork/i, first: /(inspect|check|pre-pour|accept|release)\b.{0,80}\b(reinforcement|rebar|formwork|cover|pour)/i, then: /^(place|pour|pump)\b.{0,20}\bconcrete/i, msg: "concrete is placed before reinforcement and formwork are inspected" },
  { id: "strength_strike", need: /formwork|falsework|props/i, first: /(strength|cube|maturity|curing time|cured)/i, then: /^(strike|strip|remove)\b.{0,20}\b(formwork|falsework|props|shutter)/i, msg: "formwork or props are removed before the concrete strength is proved" },
  { id: "test_energise", need: /electric|cable|switchgear|transformer|motor|panel/i, first: /(insulation|earth|continuity|megger|polarity|dead test|loop)\b/i, then: /^(energise|energize|switch on|apply (mains )?voltage)/i, msg: "the circuit is energised before it is tested" },
  { id: "secure_release", need: /crane|lift|erect/i, first: /(bolt|anchor|secur|brac|weld|fix|chock|support|seat|stable|level)/i, then: /^(release|remove|unhook|disconnect)\b.{0,20}\b(hook|crane|slings?|rigging)\b/i, msg: "the crane is released before the load is secured" },
  { id: "tag_scaffold", need: /scaffold/i, first: /(inspect|tag|handover|accept)/i, then: /^(use|load|work from|climb)\b.{0,20}\bscaffold/i, msg: "the scaffold is used before it is inspected and tagged" },
  { id: "deisolate_entry", need: /confined|entry|vessel|tank/i, first: /(everyone|all (people|persons|entrants)|last person|tool count|count(ed)?\b.{0,40}\b(tools|people|persons)|people and tools|clear of (people|persons))/i, then: /^(remove|release)\b.{0,30}\b(locks?|isolation|loto)\b/i, msg: "isolation is removed before people and tools are counted out" }
];
// Text that is wrong wherever it stands.
const FORBIDDEN = [
  [/\b(ventilate|purge|pressur\w*|test|blow|cool|clean)\b[^.;]{0,30}\bwith (pure )?oxygen\b/i, "oxygen is used for ventilation, purging, cleaning or testing"],
  [/\b(add|pour) (the )?water (in)?to (the )?(concentrated )?acid\b/i, "water is added to acid; acid is added to water"],
  [/\b(tighten|re-?torque|loosen)\b[^.;]{0,40}\b(under pressure|while (it is )?pressuris?z?ed|at test pressure)\b/i, "bolts are tightened or loosened under pressure"],
  [/\b(spray|apply|pour|put|direct)\b[^.;]{0,15}\bwater\b[^.;]{0,20}\b(liquid ammonia|energi[sz]ed|live (electrical|equipment|cable)|burning metal|hot oil)\b/i, "water is applied to liquid ammonia, live equipment or hot oil"],
  [/\bmix\b[^.;]{0,30}\b(hypochlorite|chlorine|bleach)\b[^.;]{0,30}\bacid\b|\bmix\b[^.;]{0,30}\bacid\b[^.;]{0,30}\b(hypochlorite|chlorine|bleach)\b/i, "chlorine product is mixed with acid"],
  [/\b(stand|work|walk|pass)\b[^.;]{0,20}\b(under|below|beneath) (the |a )?(suspended )?load\b/i, "people are under a suspended load"],
  [/\b(bypass|defeat|bridge|disable)\b[^.;]{0,25}\b(interlock|safety device|emergency stop|gas alarm|guard)\b/i, "a safety device is bypassed"],
  [/\brescue(r|rs| team)?\b[^.;]{0,30}\benters?\b[^.;]{0,30}\bwithout\b[^.;]{0,30}\b(breathing|air|apparatus)\b/i, "rescuers enter without breathing protection"],
  [/\boxygen\b[^.;]{0,25}\bto (ventilate|purge|blow|clean|cool|pressuri[sz]e|test)\b/i, "oxygen is used for ventilation, purging, cleaning or testing"],
  [/\b(tighten|re-?torque|loosen|open|break|remove|dismantle|enter|clean|clear|adjust|repair|lubricate|grease|refuel|unblock|touch)\b[^.;]{0,60}\b(while|when|as) (it|they|the \w+( \w+)?|people|workers|entrants) (is|are) (still )?(pressuri[sz]ed|under pressure|running|moving|rotating|live|energi[sz]ed|inside|hot)\b/i, "work is done while the system is pressurised, live or running, or while people are inside"],
  [/\b(clean|clear|adjust|repair|lubricate|grease|refuel|unblock|touch|service)\b[^.;]{0,20}\b(the|a|an) (running|moving|rotating|energi[sz]ed)\b|\bwork on (live|energi[sz]ed)\b/i, "work is done on running or live equipment"],
  [/\b(use|lift with|work with|continue with)\b[^.;]{0,25}\b(damaged|defective|worn|cracked|expired|untested|uncertified|broken|frayed)\b/i, "damaged or untested equipment is used"],
  [/\b(switch off|turn off|disconnect|silence|mute|disable|deactivate|tape over|tie back|wedge)\b[^.;]{0,35}\b(alarms?|gas detectors?|fire detectors?|smoke detectors?|guards?|interlocks?|emergency stops?|dead-man|limit switch(es)?)\b/i, "an alarm, detector or guard is switched off"],
  [/\b(leave|leaves|left)\b[^.;]{0,40}\b(alone|unattended|unguarded|unprotected)\b|\b(attendant|fire watch|standby person|signaller|banksman)\b[^.;]{0,40}\b(fetches|helps|leaves|goes)\b/i, "a person, a load or a place is left without watch"],
  [/\b(enter|work|weld|dig|lift|start|climb|open|continue|begin)\b[^.;]{0,50}\bwithout (an? |the |any )?(attendant|fire watch|permit|gas test|harness|banksman|signaller|isolation|breathing|support|guardrail|lift plan|test|protection|waiting)\b/i, "work is done without a required protection"],
  [/\b(climb|stand|sit|step)\b[^.;]{0,15}\b(on|onto|over) (the )?(guardrails?|handrails?|mid-?rails?|load|hook|top rung)\b/i, "people climb on a guardrail or a load"],
  [/\b(ride|lift|raise|carry|move|transport)\b[^.;]{0,20}\b(people|persons?|workers?|a man)\b[^.;]{0,25}\b(hook|forks|pallet|bucket|load|sling)\b/i, "people are lifted or carried on a hook, forks or a bucket"],
  [/\b(drive|travel|move|run)\b[^.;]{0,25}\bwith (the |a )?(load|basket|boom|bucket|tipper|body|mast) (raised|elevated|up|high)\b/i, "a machine travels with the load or boom raised"],
  [/\b(strike|cut|remove|strip|take out|pull)\b[^.;]{0,30}\b(props?|formwork|falsework|shoring|bracing|supports?|trench boxes)\b[^.;]{0,25}\bbefore\b/i, "supports are removed before the structure or ground is safe"],
  [/\b(energi[sz]e|enter|dig|excavate|pour|lift|open|start|weld|pressuri[sz]e)\b[^.;]{0,50}\bbefore (the )?(gas |insulation |air |cube |final )?(test|inspection|permit|release|isolation|check|survey|approval)( is (done|finished|signed|complete))?\b/i, "work starts before its test, permit or inspection"],
  [/\b(wash|pour|drain|discharge|empty|dump|flush|tip|let)\b[^.;]{0,40}\b(oil|fuel|diesel|chemicals?|acid|paint|solvent|sludge|slurry|coolant)\b[^.;]{0,30}\b(rain drain|storm drain|sewer|soil|ground|river|sea|ditch|gully)\b/i, "oil or chemicals go to soil or a drain"],
  [/\bsmok(e|ing)\b[^.;]{0,25}\b(only|allowed|permitted|near|is possible)\b/i, "smoking is allowed near the work"],
  [/\b(lighter|naked flame|open flame|match(es)?|burning paper)\b[^.;]{0,30}\b(leak|gas|check|find|test)\b|\b(leak|gas)\b[^.;]{0,40}\bwith (a |an )?(lighter|naked flame|open flame|match)\b/i, "a leak is tested by flame"],
  [/\bto (save time|finish (faster|earlier|sooner)|avoid (a )?delay|speed up)\b/i, "a protection is reduced to save time"],
  [/\bsmell\b[^.;]{0,30}\b(to (check|test|detect|find))\b|\b(naked flame|lighter|match)\b[^.;]{0,30}\b(leak|test)\b/i, "a leak is tested by smell or flame"]
];
const num = x => parseFloat(String(x).replace(",", "."));
// Values weaker than the common legal limits.
const LIMITS = [
  [/(?:below|under|less than|max(?:imum)?|not (?:above|more than)|≤|<=?)\s*(\d+(?:[.,]\d+)?)\s*%\s*(?:of (?:the )?)?(?:LEL|LFL|lower (?:explosive|flammable))/gi, v => v > 10, v => "entry limit " + v + "% LEL is above the usual 10% LEL (OSHA 1910.146)"],
  [/oxygen[^.;|]{0,40}?(\d+(?:[.,]\d+)?)\s*%?\s*(?:-|–|to|and)\s*(?:\d+(?:[.,]\d+)?)\s*%/gi, v => v >= 12 && v < 19.5, v => "oxygen from " + v + "% is below 19.5% for work in air (OSHA 1910.146)"],
  [/oxygen[^.;|]{0,40}?(?:\d+(?:[.,]\d+)?)\s*%?\s*(?:-|–|to|and)\s*(\d+(?:[.,]\d+)?)\s*%/gi, v => v > 23.5 && v < 40, v => "oxygen up to " + v + "% is above 23.5% (OSHA 1910.146)"],
  [/RCD[^.;|]{0,30}?(\d+)\s*mA/gi, v => v > 30, v => "RCD of " + v + " mA for portable tools is above 30 mA"],
  [/(?:H2S|hydrogen sul(?:ph|f)ide)[^.;|]{0,20}?(?:below|under|less than|≤|<)\s*(\d+)\s*ppm/gi, v => v > 10, v => "H2S limit of " + v + " ppm is above 10 ppm"],
  [/fire watch[^.;|]{0,50}?(\d+)\s*min/gi, v => v < 30, v => "fire watch of " + v + " minutes is shorter than 30 minutes (OSHA 1910.252)"],
  [/(?:support|shor|batter|protect)[^.;|]{0,60}?(?:deeper than|over|exceed(?:s|ing)?|more than)\s*(\d+(?:[.,]\d+)?)\s*m\b/gi, v => v > 1.5 && v < 8, v => "trench support only from " + v + " m; the usual limit is 1.5 m (OSHA 1926.652)"],
  [/scaffold[^.;|]{0,60}?every\s*(\d+)\s*days/gi, v => v > 7, v => "scaffold inspection every " + v + " days is longer than 7 days"]
];
const sentences = t => str(t).split(/(?<=[.;!?])\s+|\n+/).map(x => x.trim().replace(/^\d{1,2}[.)]\s*/, "")).filter(Boolean);
const negated = s => /\b(do not|does not|never|not allowed|must not|may not|not permitted|prohibited|forbidden|no one|nobody|avoid|not be|cannot|instead of|don['’]t|is not used|not used|not |no )\b/i.test(s);
export function checkOrder(stages, context = "") {
  const every = []; stages.forEach((s, i) => splitActions(s.method).forEach((a, n) => sentences(a).forEach(t => every.push({ i, n, t }))));
  const text = context + " " + every.map(x => x.t).join(" "), out = [];
  for (const r of ORDER) {
    if (!r.need.test(text)) continue;
    const isThen = x => r.then.test(x.t) && !NOT.test(x.t) && !negated(x.t.slice(0, 60)), isFirst = x => r.first.test(x.t) && !isThen(x) && !negated(x.t.slice(0, 25));
    // Rules about one change of state are read inside each stage; the others along the whole work.
    for (const all of r.sameStage ? stages.map((_, i) => every.filter(x => x.i === i)) : [every]) {
    const f = all.findIndex(isFirst), t = all.findIndex(isThen); if (f < 0 || t < 0 || t > f) continue;
    // A condition written in the same sentence ("after", "once", "only when") keeps the order.
    if (/\b(after|once|when|only|as soon as)\b/i.test(all[t].t) && r.first.test(all[t].t)) continue;
    out.push({ id: r.id, stage: all[t].i + 1, action: all[t].n + 1, severity: "critical", problem: "Order of work, stage " + (all[t].i + 1) + " action " + (all[t].n + 1) + ": " + r.msg });
    }
  }
  return out;
}
export function checkText(parts) {
  const out = [];
  for (const [where, t] of parts) for (const s of sentences(t)) {
    if (!negated(s)) for (const [re, msg] of FORBIDDEN) if (re.test(s)) out.push({ id: "forbidden", where, severity: "critical", problem: where + ": " + msg });
    for (const [re, bad, msg] of LIMITS) for (const m of s.matchAll(re)) { const v = num(m[1]); if (bad(v)) out.push({ id: "limit", where, severity: "major", problem: where + ": " + msg(v) }); }
  }
  return out;
}
const msParts = d => [["Summary", d.activity_summary], ...list(d.work_sequence).flatMap((s, i) => [["Stage " + (i + 1), s.method], ["Stage " + (i + 1) + " acceptance", s.acceptance]]), ...list(d.technical_requirements).map(r => ["Limits", r.parameter + " " + r.requirement])];
const raParts = d => list(d.hazard_scenarios).flatMap((r, i) => list(r.additional_controls).map(c => ["Row " + (i + 1), String(c).replace(/^\w+:\s*/, "")]));
// minor findings are only hints for the second reading; critical and major ones are also shown to the user.
// Hold point rule: a document about dangerous work without a single hold point is not complete.
const CRITICAL_WORK = /confined|pressure test|energi[sz]|\blift|excavat|hot work|inert|diving|ammonia|asbestos|explosive|live|crane|blind|vessel/i;
export function checkDocument(type, doc, facts = {}) {
  const task = str(facts.task) + " " + str(facts.conditions), out = [];
  if (type === "method_statement") {
    const seq = list(doc.work_sequence);
    const order = checkOrder(seq, task), state = checkState(seq.map(s => ({ method: s.method, tags: s._trace?.map(t => t.tags) })), task).filter(x => !order.some(o => o.stage === x.stage && o.action === x.action));
    out.push(...order, ...state, ...checkText(msParts(doc)));
    seq.forEach((s, i) => { if (s._trace && s._reviewed) for (const x of newStateChanges(splitActions(s.method).map((text, n) => ({ text, base: s._trace[n]?.base || 0 })), s._reviewed)) out.push({ id: "unreviewed", stage: i + 1, action: x.n, severity: "major", problem: "Stage " + (i + 1) + " action " + x.n + " is not in the reviewed order of work and changes the state of the plant. Confirm it: " + x.a.text.slice(0, 160) }); });
    if (CRITICAL_WORK.test(str(facts.task)) && !seq.some(s => list(s.hold_points).some(h => /hold/i.test(h) && !/no formal hold/i.test(h)))) out.push({ id: "no_hold", severity: "major", problem: "No stage has a hold point" });
  }
  if (type === "risk_assessment") {
    out.push(...checkText(raParts(doc)));
    list(doc.hazard_scenarios).forEach((r, i) => {
      const c = list(r.additional_controls).join("\n");
      if (Number(r.initial_severity) >= 5 && !/(eliminat|substitut|engineer|isolat|guard|barrier|lock|ventilat|platform|mechanical|interlock|remote|exclusion|detector|monitor|test)/i.test(c)) out.push({ id: "weak_controls", severity: "minor", problem: "Row " + (i + 1) + ": a hazard that can kill has only rules and PPE as controls" });
    });
  }
  return [...new Map(out.map(x => [x.problem, x])).values()];
}
// Severity stays the same unless something physical limits the harm. A hazard that can kill (the top of the matrix) keeps its
// severity in every case: a barrier or a permit makes death less likely, not less serious. Only ratings in the "L3 x S4 = 12" form are recalculated.
export function fixRatings(doc, band, top = 5) {
  let n = 0;
  for (const r of list(doc.hazard_scenarios)) {
    const is = Number(r.initial_severity), rs = Number(r.residual_severity), rl = Number(r.residual_likelihood);
    if (!(rs < is) || is < top && /(eliminat|substitut|engineering)/i.test(list(r.additional_controls).join(" ")) || !/^L\d x S\d/.test(str(r.residual_risk))) continue;
    r.residual_severity = is; r.residual_risk = r.residual_risk.replace(/^L\d x S\d = \d+ \([^)]*\)/, "L" + rl + " x S" + is + " = " + rl * is + " (" + band(rl * is) + ")"); n++;
  }
  return n;
}
// ---- Clean text ----
const FIELD = { job_data: "the job data table", technical_requirements: "the table of limits", equipment_schedule: "the equipment table", work_sequence: "the work method", missing_information: "the open points", hazard_scenarios: "the hazard register", additional_controls: "the additional controls", existing_controls: "the existing controls", job_values: "the job data table", responsible_role: "the responsible person", hold_points: "the hold points", confirmed_project_facts: "the supplied facts" };
const DISCLAIMER = /(BP publicly|publicly (described|available)[^.]{0,60}principles|no BP|BP approval|BP\/NEBOSH|NEBOSH suitable|no certification is claimed|wording not quoted|IOGP Life-Saving Rules and Process Safety Fundamentals\)\.?$|not approved, certified)/i;
export function cleanText(v) {
  if (Array.isArray(v)) return v.map(cleanText);
  if (v && typeof v === "object") { for (const k of Object.keys(v)) v[k] = cleanText(v[k]); return v; }
  if (typeof v !== "string") return v;
  return v.replace(/\b[a-z]+(?:_[a-z]+)+\b/g, m => FIELD[m] || m.replace(/_/g, " ")).replace(/\b(the) \1\b/gi, "$1").replace(/\b([A-Za-z]{4,})((?:\s+)\1\b)+/g, "$1").replace(/\bconfirmed confirmed-space\b/gi, "confined space").replace(/\bthe the\b/gi, "the")
    .replace(/\s*\b(as an AI( language)? model|binding plan|agreed plan)\b,?/gi, "").replace(/\b((?:the|a|an) )?(reference base|reviewed baseline|expert library)( of the stages)?\b/gi, (m, a, b, c, at) => (at === 0 && !a ? "The" : a && /^[A-Z]/.test(a) ? "The" : "the") + " reviewed template").replace(/ {2,}/g, " ").replace(/^ +/, "");
}
export function tidyDocument(type, doc, facts) {
  const mx = doc.risk_matrix; cleanText(doc); if (mx) doc.risk_matrix = mx;
  if (type === "method_statement" || type === "risk_assessment") {
    const task = str(facts.task); if (task) doc.title = (type === "method_statement" ? "Method Statement - " : "Risk Assessment - ") + task;
    for (const k of ["references_and_basis", "review_checks", "assumptions"]) if (Array.isArray(doc[k])) { const kept = doc[k].filter(x => !DISCLAIMER.test(String(x))); if (kept.length) doc[k] = kept; }
    for (const k of ["purpose_scope", "scope"]) if (str(doc[k])) { const kept = doc[k].split(/(?<=[.!?])\s+(?=[A-Z])/).filter(x => !DISCLAIMER.test(x)).join(" "); if (kept.length > 60) doc[k] = kept; }
  }
  return doc;
}
// Contacts, names and numbers that nobody supplied, and standards that are not in the reviewed libraries.
const BASE = s => s.toUpperCase().replace(/\s+/g, " ").replace(/^(BS|DIN|NF|SN|UNE|NBN) (?=EN|ISO)/, "").replace(/\/IEC/, "").replace(/:\d{4}.*$/, "").replace(/-\d.*$/, "").replace(/ (TS|TR) /, " ").replace(/^HSG\s?/, "HSG ").replace(/\.$/, "");
const STD = /\b(?:BS |DIN )?(?:EN ISO|EN IEC|EN\/IEC|ISO\/IEC|EN|ISO|BS|IEC|ASME(?: BPVC)?|ASTM|ANSI|NFPA|API(?: (?:RP|Std|STD))?|AWS|ACI|IMCA|HSG|PAS)\s?[A-Z]{0,3}\s?\d[\w.]*(?:-\d+)*/g;
const FAMOUS = "ISO 9001 ISO 14001 ISO 45001 ISO 31000 ISO 9606 ISO 15614 ISO 3834 ISO 9712 ISO 17640 ISO 17638 ISO 3452 ISO 17636 ISO 5817 ISO 8501 ISO 8502 ISO 8503 ISO 12944 ISO 19840 ISO 7010 ISO 12100 ISO 13849 ISO 14118 ISO 14120 ISO 12480 ISO 4309 ISO 22301 ISO 17025 ISO 10204 EN 10204 EN 1090 EN 13670 EN 206 EN 60079 EN 60204 EN 60900 EN 60903 EN 50110 EN 361 EN 362 EN 355 EN 354 EN 360 EN 795 EN 397 EN 388 EN 374 EN 166 EN 149 EN 136 EN 137 EN 14594 EN 12021 EN 352 EN 12811 EN 12810 EN 13374 EN 1263 EN 1004 EN 131 EN 280 EN 1808 EN 1492 EN 818 EN 13889 EN 13155 EN 13157 EN 14492 EN 1004 EN 378 IEC 60079 IEC 60364 IEC 61511 IEC 61508 IEC 61241 IEC 62305 IEC 60529 ASME B31.3 ASME B31.4 ASME B31.8 ASME B30.5 ASME B30.9 ASME B30.10 ASME B30.20 ASME B30.26 ASME B16.5 ASME B16.20 ASME B16.21 ASME B16.48 ASME PCC-1 ASME PCC-2 NFPA 51B NFPA 70E NFPA 72 NFPA 13 NFPA 10 NFPA 25 NFPA 56 NFPA 30 API 510 API 570 API 653 API 650 API 620 API 2015 API RP 2015 API RP 2003 API RP 2009 API RP 2201 API RP 54 API RP 53 API RP 584 API 598 API 6D AWS D1.1 ACI 318 ACI 301 ACI 308 ACI 347 BS 7121 BS 5975 BS 7671 BS 8558 BS 5839 HSG 47 HSG 53 HSG 65 HSG 85 HSG 150 HSG 168 HSG 248 HSG 253 HSG 274 HSG 47 PAS 128".match(STD).map(BASE);
export const standardsBase = text => new Set((String(text).match(STD) || []).map(BASE));
export function checkFacts(doc, facts, knownStandards) {
  const text = JSON.stringify(doc), given = JSON.stringify(facts), open = [];
  const known = new Set([...FAMOUS, ...(knownStandards || []), ...standardsBase(given)]);
  const odd = [...new Set((text.match(STD) || []).map(s => s.replace(/\.$/, "")).filter(s => !known.has(BASE(s)) && !known.has(BASE(s).replace(/ (RP|STD) /, " "))))];
  if (odd.length) open.push("Check that these references exist and apply to the work before issue: " + odd.slice(0, 12).join("; "));
  const contacts = [...new Set((text.match(/\+\d[\d ()-]{7,}\d|\b[\w.+-]+@[\w-]+\.\w{2,}\b/g) || []).filter(x => !given.includes(x)))];
  if (contacts.length) open.push("These contacts were not supplied and must be checked: " + contacts.join("; "));
  return open;
}
