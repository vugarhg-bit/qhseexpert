import test from "node:test";
import assert from "node:assert/strict";
import { buildAssessment } from "../../functions/api/ai/assess-library.js";
import { refreshAssessment, planRows } from "../app/assess-core.js";
const D = { policy: ["Policy", "QES", 1], hazard: ["Hazard register", "S", 2], design: ["Design control", "Q", 3], calibration: ["Calibration register", "Q", 3], capa: ["Corrective action", "QES", 4], audit: ["Internal audit", "QES", 4], review: ["Management review", "QES", 4] };
const cl = { policy: "5.2", hazard: "6.1.2.1", design: "8.3", calibration: "7.1.5", capa: "10.2", audit: "9.2", review: "9.3" };
const lib = { docs: D, aud: { TM: "Top management" }, profiles: [], core: Object.keys(D).map(d => ({ c: [...D[d][1]].map(s => [s, cl[d]]), a: "TM", d, m: 1, q: "Show it?", e: "Papers", g: "Gap" })), guide: Object.fromEntries(Object.keys(D).map(d => [d, { f: "S", gate: 1, good: "Good " + d, why: "Why " + d, do: ["create " + d, "update " + d, "improve " + d, "keep " + d] }])) };
const T = new Date("2026-12-23"), go = i => buildAssessment(lib, { project: "Co", au_standards: "9001", ...i }, T);
test("each answer leads to its own advice", () => {
  const r = Object.fromEntries(go({ au_answers: "policy=no; calibration=paper; capa=used; audit=proven" }).doc.assessment_rows.map(x => [x.key, x]));
  assert.deepEqual([r.policy.verdict, r.calibration.verdict, r.capa.verdict, r.audit.verdict, r.review.verdict], ["Create", "Update", "Improve", "Keep", "Find out"]);
  assert.equal(r.policy.recommendation, "create policy."); assert.equal(r.calibration.recommendation, "update calibration."); assert.equal(r.capa.recommendation, "improve capa."); assert.ok(!r.hazard);
});
test("no answers, no result", () => { assert.equal(go({}), null); assert.equal(go({ au_answers: "policy=unsure" }), null); assert.equal(buildAssessment(lib, { au_answers: "policy=no" }), null); });
test("unknown answers do not change the score; not applicable only where it is allowed", () => {
  const a = go({ au_answers: "policy=proven; audit=no" }).doc.result; assert.equal(a.score, 50); assert.equal(a.answered, 2); assert.match(a.stage, /Not enough/);
  const d = go({ au_answers: "design=na; policy=na; audit=no" }).doc; assert.ok(!d.assessment_rows.some(r => r.key === "design") && d.assessment_rows.some(r => r.key === "policy")); assert.ok(d.assumptions.some(x => x.includes("design control")));
});
test("certification is not suggested while audit, review or corrective action lack proof", () => {
  const all = Object.keys(D).filter(k => k !== "hazard").map(k => k + "=proven").join("; "); assert.match(go({ au_answers: all }).doc.certification_view[0], /nothing blocks/);
  assert.match(go({ au_answers: all.replace("review=proven", "review=used") }).doc.certification_view[0], /Do not book/);
});
test("people first: an accident moves hazard work to the start; other standards are suggested with a reason", () => {
  const d = go({ au_standards: "9001; 45001", au_signals: "accident; permit", au_answers: "policy=no; hazard=paper; audit=no" }).doc; assert.equal(planRows(d)[0].key, "hazard"); assert.match(d.first_steps[0], /^Hazard/);
  assert.ok(d.what_is_better.some(x => x.startsWith("Consider ISO 14001"))); assert.ok(d.what_is_better.some(x => x.includes("one integrated system")));
});
test("changing a result on the page updates score, steps and view", () => {
  const d = go({ au_answers: "policy=no; audit=no", au_target: "2027-06-01" }).doc; const s = d.result.score; d.assessment_rows.find(r => r.key === "policy").verdict = "Keep"; refreshAssessment(d);
  assert.ok(d.result.score > s); assert.ok(!d.first_steps.some(x => x.startsWith("Policy"))); assert.ok(d.assessment_rows.filter(r => r.verdict !== "Keep").every(r => r.due <= "2027-06-01" && r.due > "2026-12-23"));
});

test("Pro text with numbered steps: the first page shows only the first step; an accident in the free text is urgent", () => {
  const d = go({ au_standards: "9001; 45001", au_answers: "policy=paper; hazard=paper; audit=no", au_notes: "A worker fell from a ladder in March." }).doc; assert.match(d.first_steps[0], /^Hazard/);
  for (const r of d.assessment_rows) r.recommendation = "1. Do one thing.\n2. Do another."; refreshAssessment(d); assert.ok(d.first_steps[0].endsWith("Do one thing."));
  for (const r of d.assessment_rows) r.recommendation = "1. Do one thing. 2. Do another."; refreshAssessment(d); assert.ok(d.first_steps[0].endsWith("Do one thing."));
});

test("ISO 9001 alone: an element that only another standard asks about is left out and does not break the result", () => {
  const lib = { docs: { policy: ["Policy", "QS", 1], contractor: ["Contractor safety control", "QS", 3] }, aud: { TM: "x" }, profiles: [], core: [{ c: [["Q", "5.2"], ["S", "5.2"]], a: "TM", d: "policy", m: 1, q: "?", e: "Papers", g: "G" }, { c: [["S", "8.1.4"]], a: "TM", d: "contractor", m: 1, q: "?", e: "Papers", g: "G" }], guide: Object.fromEntries(["policy", "contractor"].map(d => [d, { f: "S", good: "g", why: "w", do: ["a", "b", "c", "d"] }])) };
  const r = s => buildAssessment(lib, { project: "C", au_standards: s, au_answers: "policy=no; contractor=no" }, new Date("2026-12-23")).doc.assessment_rows.map(x => x.key);
  assert.deepEqual(r("9001"), ["policy"]); assert.deepEqual(r("9001; 45001").sort(), ["contractor", "policy"]);
});
