import test from "node:test";
import assert from "node:assert/strict";
import { register, basisRows, raFormat, raTables } from "../app/export-layout.js";
const obj = { scope: "s", work_steps: ["a"], risk_matrix: "m", ppe_schedule: ["p"], competence_and_training: ["c"], simops_interfaces: ["x"], assumptions: ["y"], hazard_scenarios: [
  { work_step: "a", hazard_source: "h", potential_consequences: ["burn"], persons_exposed: "Crew", existing_controls: ["e"], additional_controls: ["f"], initial_risk: "L3 x S5 = 15 (High)", residual_risk: "L1 x S5 = 5 (Medium)" },
  { work_step: "a", hazard_source: "k", initial_risk: "L1 x S2 = 2 (Low)", residual_risk: "L1 x S1 = 1 (Low)" }] };
test("the four risk assessment formats have their own columns", () => {
  const heads = ["RA-00", "RA-01", "RA-02"].map(f => register("risk_assessment", obj, f).headers.join("|"));
  assert.equal(new Set(heads).size, 3);
  for (const f of ["RA-00", "RA-01", "RA-02", "RA-03"]) { const r = register("risk_assessment", obj, f); assert.ok(r.rows.length === 2 && r.rows.every(x => x.length === r.headers.length)); }
});
test("no consequence is lost in the short formats", () => { for (const f of ["RA-00", "RA-02"]) assert.match(JSON.stringify(register("risk_assessment", obj, f).rows[0]), /May cause: burn/); });
test("the detailed format lists the high risks and a table for simultaneous work", () => {
  const t = raTables(obj, "RA-03"); assert.equal(t.length, 2); assert.equal(t[0].rows.length, 1); assert.equal(raTables(obj, "RA-01").length, 0);
  assert.ok(t.every(x => Math.abs(x.widths.reduce((a, b) => a + b) - 1) < 0.001 && x.rows.every(r => r.length === x.headers.length)));
});
test("older documents without a format keep the full register", () => { assert.equal(raFormat("risk_assessment", {}), "RA-01"); assert.equal(raFormat("method_statement", { document_template_id: "RA-00" }), ""); assert.ok(basisRows("risk_assessment", obj, "RA-01").length > basisRows("risk_assessment", obj, "RA-02").length); });
import { sayOnce } from "../app/export-layout.js";
test("the note 'to be confirmed on site' is written once per cell and never lost", () => { const r = sayOnce(["Permit system (to be confirmed on site)", "Trained crew (to be confirmed on site)"]); assert.deepEqual(r, ["Permit system", "Trained crew", "All of these to be confirmed on site"]); const mixed = ["Permit system", "Trained crew (to be confirmed on site)"]; assert.equal(sayOnce(mixed), mixed); });
