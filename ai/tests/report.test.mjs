import test from "node:test";
import assert from "node:assert/strict";
import { KINDS, placesOf, reportRow } from "../app/report-core.js";
test("places follow the document", () => {
  const ms = placesOf({ title: "x", work_sequence: [{ step: "Prepare" }, { step: "Lift " + "very ".repeat(60) }], emergency: "Call", materials: [], ppe_schedule: ["a"] }, "method_statement");
  assert.deepEqual([ms[0], ms[1]], ["Whole document", "Stage 1: Prepare"]); assert.ok(ms[2].length < 110); assert.ok(ms.includes("Emergency") && ms.includes("Protective equipment (PPE)") && !ms.includes("Materials") && !ms.includes("Title"));
  assert.match(placesOf({ hazard_scenarios: [{ work_step: "Open the flange", hazard_source: "Trapped pressure" }] }, "risk_assessment")[1], /^Row 1: Trapped pressure$/);
  assert.deepEqual(placesOf(null, "iso_audit"), ["Whole document", "Word or PDF file"]);
});
test("a report needs a document, a kind and a text", () => {
  const ok = { org: "o", doc: "d", place: " Stage 1 ", kind: "unsafe", comment: "  Gas test is missing " };
  assert.deepEqual(reportRow(ok), { organization_id: "o", document_id: "d", place: "Stage 1", kind: "unsafe", comment: "Gas test is missing" });
  for (const bad of [{ doc: null }, { kind: undefined }, { kind: "x" }, { comment: " no " }]) assert.throws(() => reportRow({ ...ok, ...bad }));
  assert.ok(reportRow({ ...ok, comment: "a".repeat(5000), place: "b".repeat(900) }).comment.length === 2000); assert.equal(KINDS.length, 7);
});
