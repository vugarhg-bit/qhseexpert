import test from "node:test";
import assert from "node:assert/strict";
import { fromWork, fromTopic, pickHazards, buildToolbox } from "../../functions/api/ai/toolbox.js";
import { TB_WORDS, TB_SIZE } from "../app/toolbox-core.js";
import { talkParts } from "../app/toolbox.js";
const hz = (s, L, S, step) => ({ category: "Physical", source: s, mechanism: "Something falls", consequences: ["Fracture"], controls: ["Elimination: general rule", "Engineering: guard for " + s, "Administrative: check " + s + " (to be confirmed on site)", "PPE: gloves"], L, S, work_step: step });
const m = { title: "Test work", steps: ["a", "b"], ppe: ["Gloves"], stop_work: ["Guard missing"], emergency: ["Call"], profile: { hold_points: ["Permit"] }, references: ["ISO 45001"], hazards: [hz("one", 1, 1, "a"), hz("two", 3, 5, "a"), hz("three", 3, 5, "a"), hz("four", 3, 5, "a"), hz("chemical five", 2, 2, "b")] };
const ctx = { intake: {}, reason: "start", minutes: 10, focus: [], today: ["wind"] }, free = { premium: false }, pro = { premium: true };
test("the talk covers more than one step and the highest risks", () => { const p = pickHazards(m, 3, []); assert.deepEqual(new Set(p.map(x => x._step)), new Set(["a", "b"])); assert.ok(!p.some(x => /^One/.test(x.hazard))); });
test("the chosen focus comes first", () => assert.match(pickHazards(m, 1, ["chemical"])[0].hazard, /Chemical five/));
test("no register words are left in a talk", () => { const d = fromWork(m, ctx), t = JSON.stringify(d); assert.ok(!/to be confirmed|Engineering:|undefined/.test(t)); assert.equal(d.key_hazards.length, TB_SIZE[10]); assert.ok(d.before_start.some(x => /wind/i.test(x))); });
test("topics from the library", () => { const d = fromTopic({ title: "T", why: "W.", hazards: [{ hazard: "h", harm: "x", do: ["a", "b"] }], before: ["b"], stop: ["s"], emergency: ["e"], questions: [{ question: "q", answer: "a" }] }, ctx); assert.equal(d.key_hazards[0].what_we_do.length, 2); });
test("own topic and other languages are Pro only", async () => { for (const intake of [{ tb_own_topic: "New conveyor" }, { library_id: "hot_work", tb_language: "ru" }]) { const r = await buildToolbox({ env: {}, intake, planInfo: free }); assert.equal(r.code, 403); assert.equal(r.fail.pro_only, true); } });
test("an incident talk needs the facts", async () => assert.match((await buildToolbox({ env: {}, intake: { tb_reason: "incident", library_id: "hot_work" }, planInfo: free })).fail.error, /what happened/));
test("Pro: a cut answer is never saved in place of an own topic", async () => {
  const f = globalThis.fetch; globalThis.fetch = async () => new Response(JSON.stringify({ stop_reason: "max_tokens", content: [{ type: "tool_use", input: {} }] }));
  try { const r = await buildToolbox({ env: { ANTHROPIC_API_KEY: "x" }, intake: { tb_own_topic: "New conveyor", tb_language: "ru" }, planInfo: pro }); assert.equal(r.code, 502); } finally { globalThis.fetch = f; }
});
test("Pro: language, values to check and no invented event", async () => {
  const f = globalThis.fetch, input = { title: "Talk", opening: "Keep 7.5 m away.", what_happened: "Invented", key_hazards: [1, 2].map(n => ({ hazard: "h" + n, what_can_happen: "x", what_we_do: ["a", "b"] })), today_points: [], before_start: ["b"], ppe_schedule: [], stop_work_triggers: ["s"], crew_questions: [{ question: "q", answer: "a" }], emergency: ["e"], points_to_confirm: ["p"] };
  globalThis.fetch = async () => new Response(JSON.stringify({ stop_reason: "tool_use", content: [{ type: "tool_use", input }] }));
  try { const r = await buildToolbox({ env: { ANTHROPIC_API_KEY: "x" }, intake: { tb_own_topic: "New conveyor", tb_notes: "night shift" }, planInfo: pro }); assert.equal(r.doc.what_happened, ""); assert.ok(r.doc.missing_information.some(x => /7\.5 m/.test(x)));
    const ru = await buildToolbox({ env: { ANTHROPIC_API_KEY: "x" }, intake: { tb_own_topic: "New conveyor", tb_language: "ru" }, planInfo: pro }); assert.deepEqual(talkParts(ru.doc, {}).w, TB_WORDS.ru); } finally { globalThis.fetch = f; }
});
test("every language has all fixed words", () => { const k = Object.keys(TB_WORDS.en).sort(); for (const l of Object.values(TB_WORDS)) assert.deepEqual(Object.keys(l).sort(), k); });
import { emergencyLines, readyLines, stopLine, checkPoint } from "../../functions/api/ai/toolbox-words.js";
test("an emergency list holds actions, arrangements become check points", () => {
  const m = { emergency: ["Alarm and muster point briefed to all crew", "Burns: cool the burn"] }, e = emergencyLines(m, [{ hazard: "Live cable: electric shock", what_can_happen: "Death" }]);
  assert.ok(!e.some(x => /briefed/.test(x)) && e.some(x => /^Burns/.test(x)) && e.some(x => /switch off the power/.test(x))); assert.deepEqual(readyLines(m.emergency), ["Everybody knows the alarm, the way out and the muster point"]);
  assert.equal(stopLine("Weather"), "The weather goes outside the limits for this work"); assert.match(checkPoint("Fit: released by the Foreman"), /only after release by the Foreman/);
});
test("general rules never push out or join the measures of the hazard itself", () => { const g = new Set(["Elimination: general rule"]), p = pickHazards(m, 5, [], g); assert.ok(!JSON.stringify(p).includes("eneral rule")); });
test("a focus that the work does not have is said openly", () => assert.match(fromWork(m, { ...ctx, focus: ["electric"] }).missing_information[0], /no separate danger.*Electricity/));

import { inner } from "../../functions/api/ai/toolbox.js";
test("abbreviations keep their capitals inside a sentence", () => { assert.equal(inner("Fall of a tool"), "fall of a tool"); assert.equal(inner("H2S gas"), "H2S gas"); assert.equal(inner("HVAC maintenance"), "HVAC maintenance"); assert.equal(inner("A trench falls in"), "a trench falls in"); });
import { findTopic } from "../../functions/api/ai/toolbox.js";
test("an own topic finds the reviewed topic, and unrelated words do not", () => {
  const t = Object.fromEntries(["Ladders: short work only", "Grinding discs: choose, mount and check", "Charging vehicle and forklift batteries", "Covers over holes and floor openings"].map((title, i) => [i, { title }]));
  assert.equal(findTopic(t, "Ladders").title, "Ladders: short work only");
  assert.equal(findTopic(t, "changing grinding discs").title, "Grinding discs: choose, mount and check");
  assert.equal(findTopic(t, "forklift battery charging in the warehouse").title, "Charging vehicle and forklift batteries");
  for (const own of ["New conveyor", "vehicle reversing", "safety at work", ""]) assert.equal(findTopic(t, own), null, own);
});
