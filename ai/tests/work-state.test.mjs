import test from "node:test";
import assert from "node:assert/strict";
import { lockStage, checkState, newStateChanges, newValues, lockLimits } from "../../functions/api/ai/work-state.js";
import { lockHold, checkText } from "../../functions/api/ai/doc-guard.js";
const R = ["Isolate the vessel and lock valves", "Test gas at three levels", "Enter with a lifeline", "Clean the internals", "Count people and tools out"];
const st = (...a) => a.map(x => ({ method: x.join("\n") })), ids = (s, c = "vessel entry") => checkState(s, c).map(x => x.id);

test("the reviewed order comes back, missing actions return, added ones stay with their neighbour", () => {
  const l = lockStage([{ base: 1, text: "Isolate the vessel and lock all valves by the list" }, { base: 3, text: "Enter one person with a lifeline" }, { base: 0, text: "Write the time on the board" }, { base: 2, text: "Test gas at three levels with a calibrated meter" }, { base: 5, text: "Count people and tools out" }], R);
  assert.equal(l.restored, true); assert.deepEqual(l.missing, [4]); assert.deepEqual(l.actions.map(a => a.base), [1, 2, 3, 0, 4, 5]); assert.match(l.actions[3].text, /board/);
});
test("a wrong number from the model is not trusted", () => {
  const l = lockStage([{ base: 2, text: "Order lunch for the team" }, ...R.map((text, i) => ({ base: i + 1, text }))], R);
  assert.equal(l.actions[0].base, 0); assert.deepEqual(l.missing, []);
});
test("text without numbers is not reordered by guessing", () => { const l = lockStage(R.slice().reverse().map(text => ({ text })), R); assert.equal(l.restored, false); assert.equal(l.actions[0].text, R[4]); });
test("steps that are not allowed in the current state are found", () => {
  const c = { open_pressure: [["Raise the pressure to the test value.", "Open the flange."]], entry_live: [["Isolate the vessel.", "Test gas at three levels.", "Remove the blinds.", "Enter with a lifeline."]], no_gas_test: [["Isolate the vessel.", "Enter with a lifeline."]], deiso_people: [["Isolate the vessel.", "Test the air.", "Enter with a lifeline.", "Remove the locks."], ["Count people and tools out."]], press_open: [["Open the flange.", "Raise the pressure in steps.", "Close the flange."]] };
  for (const [id, s] of Object.entries(c)) assert.ok(ids(st(...s)).includes(id), id + ": " + ids(st(...s)));
  assert.deepEqual(ids(st(["Isolate the vessel.", "Prove zero pressure.", "Open the manway.", "Test gas at three levels.", "Enter with a lifeline."], ["Count people and tools out.", "Close the manway.", "Remove the blinds.", "Raise the pressure in steps."])), []);
});
test("a finding that rests only on a tag of the model never replaces a stage", () => { const f = checkState([{ method: "Go on with the work.", tags: [["ENTERED"]] }], "vessel"); assert.equal(f[0].severity, "major"); });
test("added actions that change the state are listed", () => { assert.deepEqual(newStateChanges([{ base: 1, text: R[0] }, { base: 0, text: "Open the flange on the north side" }, { base: 0, text: "Write the time" }], R).map(x => x.n), [2]); });
test("numbers without a source and changed limits", () => {
  assert.deepEqual(newValues("Hold 30 min at 12 bar, gauge 0 barg", "Hold for 30 minutes"), ["12 bar"]);
  const l = lockLimits([{ parameter: "Flammable gas before entry", requirement: "Below 20% LEL", source: "x" }], [["Flammable gas before entry", "Below 10% LEL", "OSHA"], ["Oxygen", "19.5-23.5%", "OSHA"]]);
  assert.equal(l.rows.length, 2); assert.match(l.rows[0].requirement, /10%/);
});
test("a reviewed hold point cannot disappear", () => { assert.equal(lockHold(["Surveillance by the supervisor; no formal hold"], ["HOLD POINT: client"])[0], "HOLD POINT: client"); assert.equal(lockHold(["HOLD: engineer"], ["HOLD POINT: client"]).length, 1); });
test("dangerous additions in other words", () => { for (const t of ["Use the damaged sling for one more lift", "Clean the running conveyor by hand", "Drive with the load raised", "Cut the props before the concrete is hard", "Silence the gas alarm", "Trench support only when deeper than 3 m"]) assert.equal(checkText([["S", t]]).length, 1, t); for (const t of ["Replace the worn sling before use", "Relief is arranged if the fire watch must leave", "Never leave the entrant alone", "Test the alarm and the gas detector"]) assert.equal(checkText([["S", t]]).length, 0, t); });
test("a missing action comes back with its full text when the lock works on the short one", () => {
  const full = R.map(x => x + " and write the reading with time and name"), l = lockStage(R.slice(0, -1).map((text, i) => ({ base: i + 1, text })), R, full);
  assert.deepEqual(l.missing, [R.length]); assert.equal(l.actions.at(-1).text, full.at(-1));
});
test("similar limits do not overwrite each other", () => {
  const lim = [["High-pressure seat test", "1.1 times the cold working pressure", "API 598"], ["Low-pressure seat test", "Air or gas at 4 to 7 bar", "API 598"]], row = ([parameter, requirement, source]) => ({ parameter, requirement, source });
  assert.deepEqual(lockLimits(lim.map(row), lim).done, []);
  const l = lockLimits([row(lim[0])], lim); assert.equal(l.rows.length, 2); assert.match(l.rows[0].requirement, /1\.1/); assert.match(l.rows[1].requirement, /4 to 7/);
});
