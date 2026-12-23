import test from "node:test";
import assert from "node:assert/strict";
import { checkWork, rankWorks, SPECIALIST } from "../../functions/api/ai/work-match.js";
const known = "Prepare the joint Break the flange and remove the old gasket Tighten the bolts Leak test";
test("a template is not used for a different job", () => {
  assert.equal(checkWork({ task: "Install a CCTV camera", id: "line_breaking", steps: ["Run cable", "Fix brackets"], known }).reason, "other_work");
  assert.equal(checkWork({ task: "Replace flange gasket", id: "line_breaking", steps: ["Fix camera", "Pull network cable"], known }).reason, "other_steps");
  assert.equal(checkWork({ task: "Replace flange gasket", id: "line_breaking", steps: ["Break the flange", "Tighten bolts"], known }), null);
  assert.equal(checkWork({ task: "Install a CCTV camera", id: "line_breaking", steps: ["Run cable"], confirmed: true, known }), null);
});
test("typed work: reviewed templates are offered, never taken silently", () => {
  assert.deepEqual(checkWork({ task: "Install a water pump", id: "", steps: ["Set the pump"] }).options, ["rotating_equipment"]);
  assert.equal(rankWorks("Зачистка резервуара")[0].id, "tank_cleaning"); assert.equal(rankWorks("Çən təmizlənməsi")[0].id, "tank_cleaning");
  assert.equal(checkWork({ task: "Loading of livestock", id: "", steps: ["Move animals"] }), null);
});
test("text that says nothing is sent back, specialist work is recognised", () => {
  assert.equal(checkWork({ task: "asdf qwerty", steps: ["aaa"] }).reason, "unclear_task");
  assert.equal(checkWork({ task: "Roof repair", id: "roofing", steps: ["xxx", "yyy"] }).reason, "unclear_steps");
  assert.ok(SPECIALIST.test("Diving inspection of a jetty") && !SPECIALIST.test("Line breaking"));
});
