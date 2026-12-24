import test from "node:test";
import assert from "node:assert/strict";
import { buildAudit, auditChunks } from "../../functions/api/ai/audit-library.js";
import { summary, actionRows, refreshAudit, RESULTS } from "../app/audit-core.js";
const r = (c, a, d, t, n = 0) => ({ c, a, d, p: "H", n, t, m: t === "env change" ? 0 : 1, q: "Show " + t + "?", e: "e", g: "g", x: "do " + t });
const lib = { aud: { TM: "Top management", MR: "Manager", PU: "Purchasing" }, docs: { policy: ["Policy", "QES", 1], change: ["Change control", "QES", 2], audit: ["Internal audit", "QES", 4], supplier: ["Supplier evaluation", "QE", 3], hazard: ["Hazard register", "S", 2] },
  core: [r([["Q", "5.2"], ["E", "5.2"], ["S", "5.2"]], "TM", "policy", "policy"), r([["Q", "6.3"], ["E", "6.3"]], "MR", "change", "changes", 1), r([["E", "6.3"]], "MR", "change", "env change", 1), r([["Q", "10.1"]], "MR", "audit", "improve"), r([["Q", "9.2"], ["S", "9.2"]], "MR", "audit", "audit"), r([["Q", "8.4"]], "PU", "supplier", "suppliers"), r([["S", "6.1.2.1"]], "MR", "hazard", "hazards")],
  areas: { buy: { name: "Purchasing office", a: "PU", rows: [r([["Q", "8.4"]], "PU", "supplier", "orders")] } }, profiles: [{ id: "x", name: "X", areas: ["buy"] }] };
const go = (i, t = "AU-01") => buildAudit(lib, { project: "Co", au_standards: "9001", library_id: "x", ...i }, t, new Date("2026-12-23"));
test("only clauses of the chosen standards appear, and nothing is scored in advance", () => {
  const d = go({}).doc; assert.ok(d.checklist_rows.every(x => x.clauses.startsWith("9001") && x.result === "Not assessed" && !x.finding));
  assert.ok(!d.checklist_rows.some(x => x.topic.startsWith("hazards"))); assert.equal(d.checklist_rows.find(x => x.topic === "suppliers").area, "Purchasing office");
  assert.equal(buildAudit(lib, { project: "Co" }, "AU-01"), null);
});
test("documents the client ticked decide what is marked as missing", () => {
  const d = go({ au_docs_known: "yes", au_docs: "policy" }).doc; assert.equal(d.checklist_rows.find(x => x.topic === "policy").result, "Not assessed");
  assert.equal(d.checklist_rows.find(x => x.topic === "suppliers").result, "Missing"); assert.equal(d.checklist_rows.find(x => x.topic === "orders").result, "Not assessed", "area rows are checked on site");
  assert.ok(actionRows(d).length && actionRows(d).every((x, i, a) => !i || a[i - 1].step <= x.step));
});
test("earlier editions use their own clause numbers", () => {
  const d = go({ au_edition: "2015", au_standards: "9001; 14001" }).doc; assert.ok(d.checklist_rows.find(x => x.topic === "improve").clauses.includes("10.3"));
  assert.ok(!d.checklist_rows.some(x => x.topic.startsWith("env change"))); assert.equal(d.checklist_rows.find(x => x.topic === "changes").clauses, "9001: 6.3"); assert.ok(d.audit_criteria.includes("ISO 14001:2015"));
});
test("transition covers only changed topics and is refused for ISO 45001 alone", () => {
  assert.ok(go({}, "AU-03").doc.checklist_rows.every(x => /2026 edition|audit|improve/.test(x.topic))); assert.equal(go({ au_standards: "45001" }, "AU-03"), null);
});
test("dates: due dates stay between start and target; a wrong target is reported", () => {
  const d = go({ au_date: "2027-01-01", au_target: "2027-05-01" }).doc; for (const x of d.checklist_rows) assert.ok(x.due > "2027-01-01" && x.due <= "2027-05-01");
  assert.ok(go({ au_date: "2027-05-01", au_target: "2027-01-01" }).doc.missing_information.some(x => x.includes("not later"))); assert.equal(d.audit_plan[0].day, "2027-01-01");
});
test("audit template has no proposed findings; counts follow the results", () => {
  const d = go({}, "AU-02").doc; assert.ok(d.checklist_rows.every(x => !x.action && !x.due));
  d.checklist_rows[0].result = "Major nonconformity"; d.checklist_rows[1].result = "Conforms"; d.checklist_rows[2].result = "Meets"; refreshAudit(d);
  const s = summary(d).tot; assert.deepEqual([s.assessed, s.ok, s.open], [2, 1, 1]); assert.ok(RESULTS.audit.includes("Opportunity for improvement"));
  assert.equal(auditChunks({ doc: d }, 2).flat().length, d.checklist_rows.length);
});
test("the plan has no overlaps and keeps the lunch break", () => {
  const big = { ...lib, core: Array.from({ length: 60 }, (_, i) => r([["Q", "5.2"]], ["TM", "MR", "PU"][i % 3], "policy", "t" + i)) }, p = buildAudit(big, { project: "C", au_standards: "9001", library_id: "x" }, "AU-02").doc.audit_plan;
  const m = t => t.split(":").reduce((a, b) => a * 60 + +b, 0); p.forEach((s, i) => { const [a, b] = s.time.split("-").map(m); assert.ok(b > a && b <= 1020 && !(a < 810 && b > 750)); if (i && p[i - 1].day === s.day) assert.ok(a >= m(p[i - 1].time.split("-")[1])); });
});
test("a topic that is new in 2026 is not asked for the 2015 edition", () => {
  const l = { ...lib, core: [...lib.core, { ...r([["Q", "9.2"]], "MR", "audit", "audit objective", 1), o: 1 }] }, run = e => buildAudit(l, { project: "Co", au_standards: "9001", au_edition: e }, "AU-01").doc;
  assert.ok(run("current").checklist_rows.some(x => x.topic.startsWith("audit objective"))); const d = run("2015");
  assert.ok(!d.checklist_rows.some(x => x.topic.startsWith("audit objective"))); assert.ok(d.missing_information.some(x => x.includes("ISO 9001:2026 has replaced it"))); assert.ok(!run("current").missing_information.some(x => x.includes("replaced it")));
});
