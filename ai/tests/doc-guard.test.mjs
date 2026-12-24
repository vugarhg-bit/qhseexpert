import test from "node:test";
import assert from "node:assert/strict";
import { checkOrder, checkText, applyMsReview, applyRaReview, cleanText, tidyDocument, checkFacts, fixRatings, readPlan } from "../../functions/api/ai/doc-guard.js";
const st = (...a) => a.map(x => ({ step: "s", method: x.map((t, i) => (i + 1) + ". " + t).join("\n") })), ids = (s, c) => checkOrder(s, c).map(x => x.id);

test("dangerous order of work is found", () => {
  const bad = [
    ["pyro_air", "reactor with spent catalyst, pyrophoric", st(["Purge the reactor with nitrogen.", "Replace the nitrogen atmosphere with breathable air by ventilation."], ["Dump the catalyst into purged bins."])],
    ["blinds_purge", "hydrocarbon reactor", st(["Close the manways.", "Remove isolation blinds by the register.", "Displace air with nitrogen to the oxygen limit."])],
    ["gas_test_entry", "vessel entry", st(["Enter the vessel with a lifeline.", "Test the air at three levels."])],
    ["services_dig", "excavation of a trench", st(["Excavate to 2 m depth."], ["Locate buried services with a cable locator."])],
    ["inspect_pour", "concrete slab", st(["Place the concrete in layers."], ["Inspect reinforcement and formwork with the engineer."])],
    ["strength_strike", "formwork", st(["Strike the formwork from the middle.", "Test the cube strength."])],
    ["test_energise", "electrical panel", st(["Energise the panel.", "Measure insulation resistance."])],
    ["secure_release", "crane lift of a column", st(["Lower the column on the base.", "Release the hook.", "Tighten the anchor bolts."])],
    ["isolate_open", "pump isolation", st(["Open the pump cover.", "Lock out the motor and close valves."])],
    ["deisolate_entry", "confined space entry in a tank", st(["Remove the locks and tags.", "Count people and tools out of the tank."])]
  ];
  for (const [id, ctx, s] of bad) assert.ok(ids(s, ctx).includes(id), id + " not found: " + ids(s, ctx));
});
test("the right order, prohibitions and conditions are not reported", () => {
  const good = [
    ["reactor with spent catalyst", st(["Purge with nitrogen."], ["Dump the catalyst into purged bins.", "Replace the nitrogen atmosphere with breathable air by ventilation."])],
    ["vessel entry", st(["Test the air at three levels.", "Enter the vessel with a lifeline."])],
    ["vessel entry", st(["Do not enter the vessel before the gas test.", "Test the air at three levels.", "Enter with a lifeline."])],
    ["excavation", st(["Locate services and mark them.", "Excavate by hand near marks."])],
    ["crane lift", st(["Bolt the column.", "Release the hook after the supervisor confirms that the bolts are tight."])]
  ];
  for (const [ctx, s] of good) assert.deepEqual(ids(s, ctx), [], ctx);
});
test("forbidden methods and weak limits are found, prohibitions are not", () => {
  const f = t => checkText([["Stage 1", t]]).length;
  for (const t of ["Pressurise the line with oxygen.", "Add water to the acid slowly.", "Tighten the bolts under pressure.", "Work under the suspended load to guide it.", "Bypass the interlock for the test.", "Flammable gas below 20% LEL.", "Oxygen 17-23% for entry.", "Use an RCD of 100 mA.", "The fire watch stays 15 minutes.", "Mix hypochlorite with acid cleaner."]) assert.equal(f(t), 1, t);
  for (const t of ["Never use oxygen for the test.", "Do not tighten bolts under pressure.", "Nobody stands under the load.", "Flammable gas below 10% LEL.", "Oxygen 19.5-23.5%.", "RCD not above 30 mA.", "Oxygen commonly below 4-5% while pyrophoric catalyst is present.", "Add acid to water slowly."]) assert.equal(f(t), 0, t);
});
test("corrections of the second reading are applied by number and cannot destroy a stage", () => {
  const d = { activity_summary: "a", work_sequence: st(["one action here", "two action here", "three action here", "four action here"], ["five action here", "six action here", "seven action here"]) };
  const c = (stage, action, change, text = "") => ({ stage, action, severity: "critical", problem: "p", change, text });
  const done = applyMsReview(d, { findings: [c(1, 2, "delete"), c(2, 0, "insert_after", "two action here moved"), c(1, 4, "replace", "4. four action corrected"), c(2, 1, "delete"), c(2, 2, "delete"), c(2, 3, "delete"), c(7, 1, "delete"), c(2, 9, "replace", "nothing there at all")] });
  assert.equal(d.work_sequence[0].method, "1. one action here\n2. three action here\n3. four action corrected");
  assert.match(d.work_sequence[1].method, /^1\. two action here moved\n2\. /); assert.ok(d.work_sequence[1].method.split("\n").length >= 3); assert.ok(done.length < 8);
});
test("risk register: corrections, fatal hazards from the library and honest severity", () => {
  const row = (o = {}) => ({ work_step: "Lift", hazard_category: "Physical - lifting operations", hazard_source: "Load", exposure_mechanism: "drops", initial_severity: 5, residual_severity: 2, residual_likelihood: 1, residual_risk: "L1 x S2 = 2 (Low) — proposed", additional_controls: ["Administrative: lift plan", "PPE: hard hat"], ...o });
  const d = { work_steps: [{ step: "Lift" }], hazard_scenarios: [row(), row(), row(), row()] };
  applyRaReview(d, { findings: [{ row: 1, severity: "major", problem: "p", change: "replace_controls", controls: ["Engineering: load cell on the hook", "Administrative: closed area"] }, { row: 2, severity: "minor", problem: "duplicate", change: "delete_row", controls: [] }, { row: 3, severity: "minor", problem: "duplicate", change: "delete_row", controls: [] }], missing_hazards: [] });
  assert.equal(d.hazard_scenarios.length, 3); assert.match(d.hazard_scenarios[0].additional_controls[0], /load cell/);
  assert.equal(fixRatings(d, v => v > 4 ? "Medium" : "Low"), 3); assert.equal(d.hazard_scenarios[1].residual_risk, "L1 x S5 = 5 (Medium) — proposed");
});
test("text for the client has no field names, disclaimers or doubled words", () => {
  assert.equal(cleanText("Values are in job_data and the the limit limit stays"), "Values are in the job data table and the limit stays");
  const d = tidyDocument("method_statement", { title: "X — DRAFT", references_and_basis: ["ISO 45001", "BP publicly described principles; no BP approval"], risk_matrix: "" }, { task: "Pump installation" });
  assert.equal(d.title, "Method Statement - Pump installation"); assert.deepEqual(d.references_and_basis, ["ISO 45001"]);
});
test("unknown standards and contacts are marked", () => {
  const o = checkFacts({ a: "EN 361, EN 99123-4, call +994 50 000 00 00" }, {}, []);
  assert.equal(o.length, 2); assert.match(o[0], /EN 99123/); assert.doesNotMatch(o[0], /EN 361/);
});
test("a plan that does not follow the steps is not used", () => { assert.equal(readPlan(JSON.stringify({ chosen_method: "x", stages: [{}] }), ["a", "b"]), null); assert.equal(readPlan("", ["a"]), null); });
test("the frame is read when a list comes as text, a stage is missing or a name differs", () => {
  const st = n => ({ stage: n, state_at_start: "a", state_at_end: "b", key_actions: ["x"], not_allowed: [] }), steps = ["Isolate the line", "Break the flange", "Leak test"];
  assert.equal(readPlan(JSON.stringify({ chosen_method: "m", stages: JSON.stringify(steps.map(st)), fixed_values: [] }), steps).stages.length, 3);
  const p = readPlan(JSON.stringify({ chosen_method: "m", stages: [st("Stage 1: Isolate the line"), st("Leak test")] }), steps); assert.equal(p.stages[2].state_at_start, "a"); assert.equal(p.stages[1].stage, "Break the flange"); assert.match(p.stages[1].state_at_start, /stage before/);
  assert.equal(readPlan(JSON.stringify({ chosen_method: "m", stages: [st("Paint the wall")] }), steps), null); assert.equal(readPlan("", steps), null);
});
test("a lowered severity goes back when the second reading objects", () => { const d = { work_steps: [{ step: "Lift" }], hazard_scenarios: [{ work_step: "Lift", hazard_source: "a", initial_severity: 5, residual_severity: 4, additional_controls: [] }] }; applyRaReview(d, { findings: [{ row: 1, severity: "major", problem: "Severity is lowered from 5 to 4 with no reason", change: "replace_controls", controls: ["Engineering: relief valve on the test set", "Administrative: closed area"] }], missing_hazards: [] }); assert.equal(d.hazard_scenarios[0].residual_severity, 5); });
test("a hazard that can kill keeps its severity after the controls, a smaller one may fall with a physical control", () => {
  const row = (is, rs, c) => ({ initial_severity: is, residual_severity: rs, residual_likelihood: 1, residual_risk: "L1 x S" + rs + " = " + rs + " (Low) — proposed", additional_controls: c }), band = v => v > 4 ? "Medium" : "Low";
  const d = { hazard_scenarios: [row(5, 4, ["Engineering: guardrail"]), row(4, 3, ["Engineering: guardrail"]), row(4, 3, ["PPE: gloves"])] };
  assert.equal(fixRatings(d, band), 2); assert.deepEqual(d.hazard_scenarios.map(r => r.residual_severity), [5, 3, 4]); assert.match(d.hazard_scenarios[0].residual_risk, /^L1 x S5 = 5 \(Medium\)/);
  const small = { hazard_scenarios: [row(3, 2, ["Engineering: guardrail"])] }; assert.equal(fixRatings(small, band, 3), 1);
});
