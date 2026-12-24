// Two protections that do not depend on knowing the error in advance (used by doc-guard.js and generate.js).
// lockStage: a written stage keeps every action of the reviewed stage, in the reviewed order; the model may only add detail.
// checkState: follows the state of the plant from action to action and reports a step that is not allowed in the current state.
const str = v => typeof v === "string" ? v.trim() : "", list = v => Array.isArray(v) ? v : [];
const STOPW = new Set("with from that this then into onto over under before after each every all the and for are not its their they them than when where which while only until have been being was were will must shall can may also between through against about there".split(" "));
const SAME = { check: "test", verify: "test", measure: "test", prove: "test", confirm: "test", inspect: "test", install: "fit", mount: "fit", place: "fit", set: "fit", attach: "fit", erect: "fit", close: "shut", isolate: "lock", blind: "lock", spade: "lock", remove: "take", withdraw: "take", dismantle: "take", record: "write", sign: "write", log: "write", raise: "lift", hoist: "lift", crew: "team", worker: "team", people: "person" };
const stem = w => { w = w.toLowerCase(); for (const [k, v] of Object.entries(SAME)) if (w.startsWith(k) && w.length <= k.length + 3) return v; return w.replace(/(ations?|ings?|ed|es|s)$/, "").slice(0, 7); };
export const stems = t => new Set((str(t).match(/[A-Za-z]{3,}/g) || []).filter(w => !STOPW.has(w.toLowerCase())).map(stem));
// Share of the reviewed action that is found in the written action.
export const covers = (written, base) => { const b = stems(base), w = stems(written); if (!b.size) return 0; let n = 0; for (const x of b) if (w.has(x)) n++; return n / b.size; };
// actions: [{ text, base }], base = number of the reviewed action (from 1), 0 = added by the model. Returns the corrected list.
// full: the complete text that is inserted for a missing action when reviewed holds the short one.
export function lockStage(actions, reviewed, full = reviewed) {
  const acts = list(actions).map(a => ({ text: str(a.text).replace(/^\d{1,2}[.)]\s*/, ""), base: Number.isInteger(a.base) && a.base >= 0 && a.base <= reviewed.length ? a.base : null })).filter(a => a.text.length > 5);
  const numbered = acts.length > 0 && acts.every(a => a.base !== null);
  for (const a of acts) {
    const score = reviewed.map(r => covers(a.text, r)), best = score.indexOf(Math.max(...score));
    // The number given by the model is accepted only when the text agrees with it.
    if (a.base > 0 && score[a.base - 1] < 0.2 && score[best] < 0.5) a.base = 0; else if (a.base > 0 && score[a.base - 1] < 0.2) a.base = best + 1;
    if (a.base === null) a.base = score[best] >= 0.5 ? best + 1 : 0;
  }
  // A reviewed action that is described without its number still counts.
  const have = new Set(acts.map(a => a.base).filter(Boolean)), missing = [];
  reviewed.forEach((r, i) => { if (have.has(i + 1)) return; const hit = acts.find(a => covers(a.text, r) >= 0.6); if (hit && !hit.base) hit.base = i + 1; else if (!hit) missing.push(i + 1); });
  if (!numbered) return { actions: acts, restored: false, missing };
  const head = [], groups = []; for (const a of acts) a.base ? groups.push([a]) : (groups.at(-1) || head).push(a);
  const seen = new Set(); let top = 0, restored = false;
  for (const g of groups) { const b = g[0].base; if (!seen.has(b)) { if (b < top) restored = true; top = Math.max(top, b); seen.add(b); } }
  if (restored) groups.sort((x, y) => x[0].base - y[0].base);
  for (const k of missing) { let at = 0; groups.forEach((g, i) => { if (g[0].base < k) at = i + 1; }); groups.splice(at, 0, [{ text: full[k - 1], base: k }]); }
  return { actions: [...head, ...groups.flat()], restored, missing };
}

// ---- State of the plant ----
const NO = /^(do not|never|no |not |don['’]t|nobody|without|stop|if |only |keep |confirm that|check that|verify that|plan|agree|brief|review|prepare|request|obtain|discuss|calculate|choose|compare|report|explain|agree|train|show|mark|list|hand over|write)/i;
const negated = s => /\b(do not|does not|never|not allowed|must not|may not|not permitted|prohibited|forbidden|no one|nobody|avoid|cannot|instead of|not used|not)\b/i.test(s);
export const TAGS = {
  ISOLATED: /\b(close and lock|close, lock|isolat(e|ed|ing)\b|lock(ed)? (out|off|and tag|energy)|fit (numbered )?(blinds|spades|locks)|blind (all|the)|install .{0,25}\b(blinds?|spades?)|switch off and lock|pump the section down|apply (personal )?locks?)\b/i,
  PROVED: /\b(prove|verify|test|check|confirm)\b.{0,45}\b(dead|zero|isolation|no pressure|no voltage|absence of voltage)\b|\bdepressuri[sz]e|\bdead test\b|\bzero[- ]energy\b|\bvent(ed)? and drain|\bdrain(ed)? and vent/i,
  GAS_TESTED: /\bgas[- ]?test|\btest\b.{0,40}\b(air|atmosphere|oxygen|gas)\b|\bmeasure\b.{0,30}\b(gas|oxygen|atmosphere)\b|\bgas (check|reading|measurement)|\boxygen and (gas|flammable)/i,
  OPENED: /^(slowly |carefully )?(open|break|loosen|dismantle|unbolt)\b.{0,30}\b(flange|joint|pump|cover|casing|pipe ?work|line|manway|motor)s?\b/i,
  CLOSED: /^(close|refit|reinstall|box up|bolt up|reassemble)\b.{0,40}\b(manway|cover|flange|joint|casing|hatch|door|valve body)s?\b|^fit\b.{0,20}\bnew gaskets?\b|^close with new gaskets?/i,
  ENTERED: /^(the )?(entrants?|entry team|crew|workers?|one person|team)?\s*enters?\b(?! fully)(?!.{0,30}\b(value|data|number|result|record|log|repair|point|name|trench|excavation|pit|batch|preset|location|stock|date|address|title|trailer|container|aisle|truck|area|zone|road|traffic|yard)\b)/i,
  PEOPLE_OUT: /\b(everyone|all (people|persons|entrants)|last person|people and tools|tools and people)\b|\bcount(ed)?\b.{0,40}\b(tools?|people|persons)\b|\b(tools?|people|persons)\b.{0,25}\b(count|counted|out)\b|\bremove tools\b/i,
  INERTED: /\b(purge|displace|fill|blanket|flood|inert)\w*\b.{0,60}\b(nitrogen|inert gas)\b|\bnitrogen\b.{0,20}\bpurge\b/i,
  AIR_IN: /\breplace the nitrogen\b|\b(introduce|admit|let in|ventilate with|fill with)\b.{0,30}\bair\b|\bbreathable air by\b/i,
  REACTIVE_OUT: /\b(vacuum (out|or|the|extraction)|dump\b.{0,40}\b(bin|catalyst)s?|gravity dump|unload\b.{0,30}\bcatalyst|residual removal|remove\b.{0,30}\bspent catalyst)\b/i,
  DEISOLATED: /^(remove|swing|release|withdraw|take off)\b.{0,35}\b(locks?|blinds?|spades?|isolation|loto)\b/i,
  PRESSURISED: /^(raise|increase|apply|build( up)?|bring)\b.{0,30}\bpressure\b|^pressuri[sz]e\b|^pressure[- ]test\b/i,
  DEPRESSURISED: /\bdepressuri[sz]e|^(release|reduce|bleed|lower|let down)\b.{0,25}\bpressure\b/i,
  E_TESTED: /\b(insulation|earth|continuity|polarity|loop impedance|resistance)\b.{0,40}\b(test|check|measure)|\b(test|check|measure)\w*\b.{0,50}\b(insulation|earth|continuity|polarity|circuit|cable|rcd|resistance|voltage)\b/i,
  ENERGISED: /^(energi[sz]e|switch on|apply (mains )?voltage|power up)\b(?!.{0,40}\btransmitter)/i,
  LIFTED: /^(lift|hoist|raise)\b(?!.{0,40}\b(pressure|temperature|voltage|speed|alarm|permit|question|cover|flooring|tile|jacket)\b)/i,
  SECURED: /\b(bolt|anchor|secur|brac|weld|fix|chock|seat|stable|tighten|clamp|lash|pinn)\w*/i,
  RELEASED: /^(release|remove|unhook|disconnect)\b.{0,20}\b(hook|crane|slings?|rigging)\b(?<!tail crane)/i,
  LOCATED: /\b(locat\w*|scan\w*|trial (hole|pit)s?|find|found|survey|expose|identify)\b.{0,50}\b(service|cable|pipe|utilit)|\bservice drawings?\b|\bservices? (are )?(marked|exposed|located|confirmed)\b|\bcheck\b.{0,40}\bservices?\b/i,
  DUG: /^(excavate|dig|auger|break ground(?! slab)|open the trench)\b/i,
  POURED: /^(place|pour|pump)\b.{0,20}\bconcrete\b/i,
  CHECKED: /\b(inspect|check|pre-pour|accept|release|survey)\w*\b.{0,80}\b(reinforcement|rebar|formwork|cover|pour|steel|mould|cage|bore|casing)/i
};
export const TAG_NAMES = Object.keys(TAGS);
export const tagsOf = t => { const s = str(t); if (!s || NO.test(s)) return []; const cut = s.split(/\b(?:before|until|unless)\b/i)[0]; return TAG_NAMES.filter(k => { const m = TAGS[k].exec(cut); return m && !negated(cut.slice(0, m.index + 12)); }); };
const sentences = t => str(t).split(/(?<=[.;!?])\s+|\n+/).map(x => x.trim().replace(/^\d{1,2}[.)]\s*/, "")).filter(Boolean);
const INFO = {
  open_pressure: "a joint is opened while the system is still under pressure", open_live: "equipment is opened after its isolation was removed", entry_live: "people enter after the isolation was removed", entry_inert: "people enter an inert space and no breathing air or air test is described",
  deiso_people: "isolation is removed while people are inside", deiso_open: "isolation is removed while the equipment is still open", press_people: "the system is pressurised while people are inside", press_open: "the system is pressurised while a joint is open",
  air_reactive: "air is let in before the self-heating material is removed", release_unsecured: "the crane is released before the load is secured", energise_untested: "the circuit is energised again without a test after work on it",
  no_gas_test: "people enter a space, but no gas test is described", no_locate: "ground is broken, but no search for buried services is described", no_check: "concrete is placed, but no inspection of reinforcement and formwork is described", no_secure: "the crane is released, but nothing says how the load is secured", no_etest: "a circuit is energised, but no electrical test is described"
};
// stages: [{ method, tags?: [[...] per action] }]. Tags given by the model are added to the tags found by the rules.
export function checkState(stages, context = "") {
  // Findings that rest only on a tag of the model are shown, but do not replace a stage.
  const sure = walk(list(stages).map(s => ({ method: s.method })), context), more = walk(stages, context).filter(x => !sure.some(y => y.id === x.id && y.stage === x.stage));
  return [...sure, ...more.map(x => ({ ...x, severity: "major" }))];
}
function walk(stages, context) {
  const ev = []; list(stages).forEach((s, i) => str(s.method).split(/\n+/).filter(Boolean).forEach((a, n) => { const given = list(s.tags?.[n]).filter(t => TAGS[t]); sentences(a).forEach((t, k) => ev.push({ i, n, t, tags: [...new Set([...tagsOf(t), ...(k ? [] : given)])] })); }));
  const text = context + " " + ev.map(e => e.t).join(" "), reactive = /pyrophoric|spent catalyst|self-heating/i.test(text), air = /breathing (air|apparatus)|supplied air|air source|air-fed|airline|self-contained/i.test(text), space = /confined|vessel|tank|manhole|sewer|reactor|inert|chamber|silo/i.test(text);
  const q = {}, out = [], hit = (id, e, severity = "critical") => { if (!out.some(x => x.id === id && x.stage === e.i + 1)) out.push({ id, stage: e.i + 1, action: e.n + 1, severity, problem: "State of work, stage " + (e.i + 1) + " action " + (e.n + 1) + ": " + INFO[id] }); };
  const any = t => ev.some(e => e.tags.includes(t));
  for (const e of ev) {
    const has = t => e.tags.includes(t);
    if (has("PEOPLE_OUT")) q.inside = false;
    if (has("DEPRESSURISED") || has("PROVED")) q.pressure = false;
    if (has("GAS_TESTED")) { q.tested = true; }
    if (has("SECURED") && !has("RELEASED")) q.unsecured = false;
    if (has("E_TESTED")) q.retest = false;
    if (has("REACTIVE_OUT")) q.reactiveOut = true;
    if (has("CLOSED")) q.open = false;
    if (has("ISOLATED") && !has("DEISOLATED")) { q.isolated = true; q.removed = false; }
    if (has("INERTED")) { q.inert = true; q.tested = false; }
    if (has("AIR_IN")) { if (reactive && !q.reactiveOut && any("REACTIVE_OUT")) hit("air_reactive", e); q.inert = false; }
    if (has("OPENED")) { if (q.pressure) hit("open_pressure", e); if (q.removed) hit("open_live", e); q.open = true; q.retest = true; }
    if (has("ENTERED") && space) { if (q.removed) hit("entry_live", e); if (q.inert && !air && !q.tested) hit("entry_inert", e); q.inside = true; }
    if (has("DEISOLATED")) { if (q.inside && any("PEOPLE_OUT")) hit("deiso_people", e); if (q.open && any("CLOSED")) hit("deiso_open", e); if (q.isolated) q.removed = true; q.isolated = false; }
    if (has("PRESSURISED")) { if (q.inside && any("PEOPLE_OUT")) hit("press_people", e); if (q.open && any("CLOSED")) hit("press_open", e); q.pressure = true; }
    if (has("LIFTED")) q.unsecured = true;
    if (has("RELEASED") && q.unsecured && any("SECURED")) { hit("release_unsecured", e); q.unsecured = false; }
    if (has("ENERGISED")) { if (q.retest && q.energised && any("E_TESTED")) hit("energise_untested", e); q.energised = true; }
  }
  const need = (t, w, id, ok = true) => { const e = ok && ev.find(x => x.tags.includes(t)); if (e && !any(w)) hit(id, e); };
  need("ENTERED", "GAS_TESTED", "no_gas_test", space); need("DUG", "LOCATED", "no_locate", !/tunnel|shotcrete/i.test(context)); need("POURED", "CHECKED", "no_check", !/pil(e|ing)/i.test(context)); need("RELEASED", "SECURED", "no_secure"); need("ENERGISED", "E_TESTED", "no_etest");
  return out;
}
// Actions added by the model that change the state of the plant and are not in the reviewed stage.
const STRONG = ["OPENED", "ENTERED", "AIR_IN", "DEISOLATED", "PRESSURISED", "ENERGISED", "RELEASED", "DUG", "POURED"];
export const newStateChanges = (actions, reviewed) => { const known = new Set(reviewed.flatMap(r => sentences(r).flatMap(tagsOf))); return actions.map((a, n) => ({ n: n + 1, a, t: a.base ? [] : sentences(a.text).flatMap(tagsOf).filter(t => STRONG.includes(t) && !known.has(t)) })).filter(x => x.t.length); };

// ---- Numbers and limits ----
const UNIT = "(?:mm|cm|m|km|bar|barg|kPa|MPa|psi|°C|%(?:\\s*(?:LEL|O2|oxygen))?|ppm|kN|kg|t|mA|kV|V|A|Ω|MΩ|dB\\(A\\)|min(?:utes?)?|h|hours?|days?|m\\/s|l\\/min|mg\\/l|N\\/mm²|microns?)";
const VALUE = new RegExp("(?:\\d+(?:[.,]\\d+)?\\s*(?:-|–|to)\\s*)?\\d+(?:[.,]\\d+)?\\s*" + UNIT + "(?![A-Za-z\\d])", "g"), flat = s => s.toLowerCase().replace(/\s+/g, "").replace(/–/g, "-").replace(/,/g, ".").replace(/minutes?|min$/, "min").replace(/hours?/, "h");
export const valuesIn = t => [...new Set(String(t).match(VALUE) || [])];
// Values that are neither in the supplied facts nor in the reviewed template.
export const newValues = (text, known) => { const k = new Set(valuesIn(known).map(flat)), nums = new Set((String(known).match(/\d+(?:[.,]\d+)?/g) || []).map(x => x.replace(",", "."))); return valuesIn(text).filter(v => !/^(0|100)\s*[^\d.,\s]/.test(v) && !k.has(flat(v)) && !(v.match(/\d+(?:[.,]\d+)?/g) || []).every(n => nums.has(n.replace(",", ".")))); };
// Reviewed limits always stay in the document; a written row about the same limit with other numbers is replaced.
export function lockLimits(rows, limits) {
  const out = [...list(rows)], done = [];
  for (const [parameter, requirement, source] of list(limits)) {
    // The closest row wins, and a row that belongs to another limit is never taken ("High-pressure" is not "Low-pressure").
    const n = valuesIn(requirement), same = r => flat(r.parameter || "") === flat(parameter);
    let i = out.findIndex(same), best = 0;
    if (i < 0) out.forEach((r, k) => {
      const c = covers(r.parameter, parameter);
      if (c >= 0.6 && c > best && !list(limits).some(l => l[0] !== parameter && (flat(l[0]) === flat(r.parameter || "") || covers(r.parameter, l[0]) > c))) { best = c; i = k; }
    });
    if (i < 0) { out.push({ parameter, requirement, source }); done.push("added: " + parameter); }
    else if (n.length && n.some(v => !flat(out[i].requirement || "").includes(flat(v)))) { out[i] = { parameter, requirement, source }; done.push("restored: " + parameter); }
  }
  return { rows: out, done };
}
