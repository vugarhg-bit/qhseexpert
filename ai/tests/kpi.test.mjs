// HSE KPI report: formulas, blanks, fatality and translations.
import test from "node:test";
import assert from "node:assert/strict";
import { KPIS, LANGS, FIELDS, evaluate, freshState, exampleData, emptyData, wordsOf, WORD_KEYS } from "../app/kpi-core.js";

const state = data => ({ ...freshState(2026), data: { 2026: data } });
const row = (s, id) => evaluate(s).rows.find(r => r.id === id);
const one = values => { const d = emptyData(); for (const [k, v] of Object.entries(values)) d[k][0] = v; return state(d); };

test("rates use hours worked, and a fatality counts in LTIFR and TRIR", () => {
  const s = one({ hours: 200000, lti: 1, mtc: 2, fat: 1, days: 10 });
  assert.equal(row(s, "ltifr").value, 10);
  assert.equal(row(s, "trir").value, 4);
  assert.equal(row(s, "sr").value, 50);
  assert.equal(evaluate(s).level, "crit");
  assert.equal(evaluate(s).todo[0].id, "fat");
});
test("blank injuries mean none; other blank fields mean no data", () => {
  const s = one({ hours: 1000 });
  assert.equal(row(s, "ltifr").value, 0);
  for (const id of ["nm", "obs", "tr", "rec"]) assert.equal(row(s, id).status, "na", id);
});
test("a month without hours is not counted and an empty year has no score", () => {
  assert.equal(row(one({ lti: 3 }), "fat").value, null);
  assert.equal(evaluate(state(emptyData())).score, null);
});
test("periods and unused indicators", () => {
  const s = state(exampleData());
  assert.equal(evaluate(s).sums.n, 11);
  assert.equal(evaluate(s, "q1").sums.n, 3);
  assert.equal(evaluate({ ...s, off: ["rec"] }).rows.length, KPIS.length - 1);
});
test("every text exists in every language", () => {
  const need = [...KPIS.flatMap(k => ["k_" + k.id, "a_" + k.id]), ...FIELDS.map(([k, g]) => k === "s" ? g : "f_" + k)];
  for (const key of new Set([...WORD_KEYS, ...need])) assert.equal(wordsOf(key)?.filter(Boolean).length, LANGS.length, key);
});
