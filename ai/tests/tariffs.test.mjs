import { test } from "node:test";
import assert from "node:assert/strict";
import { planAction, opensPayment, remember, recall } from "../app/tariffs.js";

test("plan buttons", () => {
  assert.equal(planAction("premium", null), "choose");
  assert.equal(planAction("premium", "free"), "buy");
  assert.equal(planAction("premium", "premium"), "current");
  assert.equal(planAction("standard", "gold"), "included");
  assert.equal(planAction("free", "gold"), "none");
  assert.equal(planAction("gold", "pro100"), "buy");
});
test("payment opens by itself only from a free account", () => {
  assert.ok(opensPayment("gold", "free"));
  assert.ok(!opensPayment("gold", "standard"));
  assert.ok(!opensPayment("free", "free"));
  assert.ok(!opensPayment("gold", null));
});
test("the chosen plan is kept for one day", () => {
  const m = new Map(), s = { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: k => m.delete(k) };
  remember(s, "k", "gold", 0);
  assert.equal(recall(s, "k", 1000), "gold");
  assert.equal(recall(s, "k", 90000000), null);
  remember(s, "k", "free");
  assert.equal(recall(s, "k"), null);
});
