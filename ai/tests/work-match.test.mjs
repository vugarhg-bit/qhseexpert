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
  assert.deepEqual(checkWork({ task: "Install a water pump", id: "", steps: ["Set the pump"] }).options, ["pump_installation", "rotating_equipment"]);
  assert.equal(rankWorks("Зачистка резервуара")[0].id, "tank_cleaning"); assert.equal(rankWorks("Çən təmizlənməsi")[0].id, "tank_cleaning");
  assert.equal(checkWork({ task: "Loading of livestock", id: "", steps: ["Move animals"] }), null);
});
test("text that says nothing is sent back, specialist work is recognised", () => {
  assert.equal(checkWork({ task: "asdf qwerty", steps: ["aaa"] }).reason, "unclear_task");
  assert.equal(checkWork({ task: "Roof repair", id: "roofing", steps: ["xxx", "yyy"] }).reason, "unclear_steps");
  assert.ok(SPECIALIST.test("Diving inspection of a jetty") && !SPECIALIST.test("Line breaking"));
});
test("every type in the form has keywords and its own standard task passes the check", async () => {
  const { MS_STAGES, MS_ONLY, MS_DATA } = await import("../app/ms-stages.js"), { WORK_IDS } = await import("../../functions/api/ai/work-match.js");
  assert.ok(Object.keys(MS_STAGES).length >= 146);
  for (const w of Object.values(MS_ONLY)) { assert.ok(WORK_IDS.includes(w.id), w.id); assert.ok(MS_DATA[w.id].length >= 5, w.id); assert.equal(checkWork({ task: w.task, id: w.id, steps: MS_STAGES[w.id], known: MS_STAGES[w.id].join(" ") }), null, w.id); }
});
