import test from "node:test";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { onRequestPost } from "../../functions/api/ai/generate.js";
import { templateFromMaster, buildMsDocument, pickMsTemplate } from "../../functions/api/ai/ms-library.js";
import { MS_STAGES, MS_ONLY } from "../app/ms-stages.js";
import { methodTables, register, columnWidths, methodClientRows, rebalanceEqualColumns } from "../app/export-layout.js";

const intake = { work_confirmed: "yes", task: "Replace a pipe flange gasket", location: "Unit 3 pipe rack", work_steps: "Isolate and drain the line\nBreak the flange joint\nFit the new gasket and bolt up" };
const row = st => ({ step: st, method: "The crew completes " + st + " in a controlled order.\n1. Confirm the permit is valid at the work point.\n2. Prove the line is at zero pressure at the gauge.\n3. Loosen the bolts on the far side first.\n4. Record the result.", acceptance: "Gauge reads zero and the certificate is signed.", responsible_role: "Pipe fitter", resources: ["Torque wrench"], prerequisites: ["Permit valid"], permits_isolations: ["Isolation certificate"], hazards_controls: ["Residual pressure (line contents): double block and bleed; gauge check; stand clear", "Dropped tools (work above ground): tool lanyards; barrier below; hard hats"], hold_points: ["Zero pressure confirmed by the Permit Issuer"], verification: "Signed isolation certificate" });

function setup(plan, claude) {
  const calls = [];
  globalThis.fetch = async (url, opts) => {
    url = String(url); const ok = b => new Response(JSON.stringify(b), { status: 200 });
    if (url.includes("anthropic")) { const b = JSON.parse(opts.body); calls.push(b); return claude(b); }
    if (url.includes("/auth/v1/user")) return ok({ id: "u1" });
    if (url.includes("/memberships")) return ok([{ role: "admin" }]);
    if (url.includes("org_is_writable")) return ok(true);
    if (url.includes("ai_org_plans")) return ok([{ plan }]);
    if (url.includes("select=id&event_type")) return ok([]);
    return ok([{ id: "d1" }]);
  };
  return calls;
}
const post = (env, i = intake) => onRequestPost({ env: { SUPABASE_URL: "https://x.supabase.co", AI_TEST_WITHOUT_LIBRARY: "yes", SUPABASE_ANON_KEY: "k", ...env }, request: new Request("https://qhseexpert.com/api/ai/generate", { method: "POST", headers: { authorization: "Bearer t", origin: "https://qhseexpert.com" }, body: JSON.stringify({ document_type: "method_statement", organization_id: "o1", intake: i }) }) });
const general = schema => Object.fromEntries(Object.entries(schema.properties).map(([k, v]) => [k, v.type === "array" ? v.items.type === "object" ? [Object.fromEntries(Object.keys(v.items.properties).map(x => [x, "Value of " + x]))] : ["Checked item for " + k.replace(/_/g, " ")] : "Written text for " + k.replace(/_/g, " ") + " at Unit 3 pipe rack"]));
const reply = o => new Response(JSON.stringify({ model: "claude-test", stop_reason: "tool_use", content: [{ type: "tool_use", name: "document", input: o }] }), { status: 200 });
const stepOf = b => { const t = JSON.stringify(b); return t.includes("STEP TASK") ? intake.work_steps.split("\n").find(s => t.includes('work_step\\\\\\"') ? t.includes('work_step\\\\\\":\\\\\\"' + s) : t.includes('work_step\\":\\"' + s)) : null; };

test("only task, location and steps are required", async () => {
  setup("standard", () => { throw Error("no paid call"); });
  const body = await (await post({ AI: { run: async () => { throw Error("not reached"); } } }, { task: "Flange work" })).json();
  const text = JSON.stringify(body);
  assert.match(text, /location/); assert.match(text, /work_steps|steps/i); assert.doesNotMatch(text, /risk_matrix/);
});

test("Pro method statement is written by Claude, one call per step, in order", async () => {
  const calls = setup("pro", b => { const st = stepOf(b); const schema = b.output_config?.format?.schema || b.tools?.[0]?.input_schema; return reply(st ? { work_sequence: [row(st)] } : general(schema)); });
  const body = await (await post({ ANTHROPIC_API_KEY: "x", AI: { run: async () => { throw Error("free model must not be used"); } } })).json();
  assert.ok(body.document, JSON.stringify(body));
  assert.deepEqual(body.document.work_sequence.map(s => s.step), intake.work_steps.split("\n"));
  assert.equal(calls.filter(b => JSON.stringify(b).includes("STEP TASK")).length, 3);
  assert.ok(calls.length <= 7, "calls: " + calls.length);
  assert.match(body.document.work_sequence[0].method, /\n2\. /);
});

test("a failed Pro step is retried once", async () => {
  let failed = 0;
  setup("pro", b => { const st = stepOf(b); if (st && st.startsWith("Break") && !failed++) return new Response("{}", { status: 500 }); return reply(st ? { work_sequence: [row(st)] } : general(b.output_config?.format?.schema || b.tools?.[0]?.input_schema)); });
  const body = await (await post({ ANTHROPIC_API_KEY: "x", AI: { run: async () => { throw Error("x"); } } })).json();
  assert.equal(body.document?.work_sequence?.length, 3, JSON.stringify(body).slice(0, 400));
});

test("client rows keep hazards and controls paired", () => {
  const [r] = methodClientRows({ work_sequence: [row("Break the flange joint")] });
  assert.equal(r.number, "1"); assert.equal(r.hazards.length, r.controls.length);
  assert.match(r.hazards[0], /^1\) Residual pressure/); assert.match(r.controls[0], /^1\) Double block/);
});

test("widths follow the text and designed client columns stay as they are", () => {
  const w = columnWidths(["No.", "Method", "Role"], [["1", "x ".repeat(400), "Fitter"]], 9000, 95);
  assert.ok(w[1] > w[2] && w[2] > w[0]);
  const t = g => "<w:tbl><w:tblGrid>" + g.map(x => '<w:gridCol w:w="' + x + '"/>').join("") + "</w:tblGrid></w:tbl>", h = ["A", "B", "C", "D", "E"], d = [["1", "x ".repeat(300), "a", "b", "c"]];
  assert.equal(rebalanceEqualColumns(t([500, 4000, 1000, 1000, 1000]), h, d), t([500, 4000, 1000, 1000, 1000]));
  assert.notEqual(rebalanceEqualColumns(t([1500, 1500, 1500, 1500, 1500]), h, d), t([1500, 1500, 1500, 1500, 1500]));
});

test("blank client cells written by Word as <w:p/> are filled", () => {
  const html = readFileSync("ai/app/index.html", "utf8"), at = html.indexOf("function openEmptyParagraphs");
  const open = new Function(html.slice(at, html.indexOf("\n", at)) + "; return openEmptyParagraphs;")();
  assert.equal(open('<w:tc><w:p w:rsidR="1"/></w:tc><w:tc><w:p/></w:tc><w:pPr/>'), '<w:tc><w:p w:rsidR="1"></w:p></w:tc><w:tc><w:p></w:p></w:tc><w:pPr/>');
});

const tpl = { id: "demo_work", approach: "The joint is opened and closed in stages.", crew: [["Supervisor", "controls the work"], ["Fitter (2)", ""]], equipment: ["Calibrated torque wrench", "Chain blocks", "Reaction arms"], materials: [["Gasket", "from the piping class"], ["Lubricant", ""]], standards: ["ASME PCC-1"], data: ["Line number", "Target torque"], limits: [["Passes", "Three passes", "ASME PCC-1"]],
  stages: [{ title: "Prepare the joint", role: "Supervisor", actions: ["Tag the joint", "Check the gasket", "Support the pipe with chain blocks"], accept: "Joint tagged", record: "Checklist", point: "S" }, { title: "Tighten the bolts", role: "Fitter", actions: ["Set the torque wrench", "Tighten in a cross pattern", "Check the gap"], accept: "All bolts at target", record: "Bolting record", point: "H QC Inspector" }] };

test("the template becomes a method statement about the work, not a hazard list", () => {
  const d = buildMsDocument(tpl, { task: "Close a flange", location: "Unit 3" }, ["Prepare the joint", "Tighten the bolts", "Paint the marker post"]);
  assert.match(d.work_sequence[1].method, /1\. Set the torque wrench\.\n2\. Tighten/);
  assert.match(d.work_sequence[1].hold_points[0], /HOLD POINT.*QC Inspector/);
  assert.ok(d.work_sequence[2].method.split("\n").length >= 3, "an added step still gets actions");
  assert.equal(d.equipment_schedule.length, 3);
  assert.ok(d.equipment_schedule.every(e => e.used_for && e.requirement && e.pre_use_check));
  assert.ok(!("stop_work_triggers" in d) && !("life_saving_rules_screen" in d));
  assert.match(d.risk_assessment_reference[0], /Risk assessment no/);
  const heads = register("method_statement", d).headers.join("|");
  assert.match(heads, /How the work is done.*Stage is complete when/); assert.doesNotMatch(heads, /Hazard/);
  assert.deepEqual(methodTables(d).map(t => t.title), ["Job data: complete the empty values before issue", "Plant, equipment and tools", "Materials", "Technical requirements and tolerances"]);
});

test("template choice: by type first, then by the wording of the task", () => {
  const lib = { demo_work: tpl, tank_erection: { ...tpl, id: "tank_erection" } };
  assert.equal(pickMsTemplate(lib, { library_id: "demo_work" }).id, "demo_work");
  assert.equal(pickMsTemplate(lib, { task: "Erection of a storage tank" })?.id, "tank_erection");
  assert.equal(pickMsTemplate(lib, { task: "Office party" }), null);
  assert.equal(templateFromMaster({ id: "x", steps: ["Clean the hall"], ms: { res: ["Vacuum"], steps: [{ method: "Clean the hall.", role: "Cleaner" }] } }).stages[0].role, "Cleaner");
});

test("documents saved with the earlier fields still export with their own columns", () => {
  assert.match(register("method_statement", { work_sequence: [{ step: "A", method: "B", hazards_controls: ["C"] }] }).headers.join("|"), /Hazards and controls/);
});

test("the form offers stages for every template", () => {
  assert.ok(Object.keys(MS_STAGES).length >= 80);
  for (const x of Object.values(MS_ONLY)) assert.ok(MS_STAGES[x.id]?.length >= 5);
  assert.ok(Object.values(MS_STAGES).every(s => s.length >= 5 && s.length <= 12));
});

test("three formats differ, job values reach the text and the programme calculates dates", async () => {
  const { finaliseMs } = await import("../../functions/api/ai/ms-library.js");
  const { fieldParts, programmeRows, flowStages } = await import("../app/export-layout.js");
  const make = () => ({ job_data: ["Test pressure", "Trench depth"], missing_information: ["Job data in section 2: enter the values before issue"], responsibilities: ["Site Supervisor: leads"], technical_requirements: [{ parameter: "Trench depth", requirement: "As drawn", source: "Drawing" }],
    work_sequence: [{ step: "Dig the trench", method: "1. Dig to depth.\n2. Check the depth.", responsible_role: "Operator", acceptance: "Depth accepted.", hold_points: ["HOLD POINT: work stops until released in writing by the Client Inspector"], verification: "Record" }, { step: "Test the pipe", method: "1. Raise the pressure.\n2. Measure the loss.", responsible_role: "Site Supervisor", acceptance: "No loss.", hold_points: ["Surveillance by the supervisor; no formal hold"], verification: "Test record" }] });
  const intake = { job_values: "Trench depth: 2 m || Test pressure: 10 bar", start_date: "2027-01-04" }, full = finaliseMs(make(), "MS-01", intake), field = finaliseMs(make(), "MS-02", intake), eng = finaliseMs(make(), "MS-03", intake);
  assert.match(full.work_sequence[0].method, /^1\. Values for this job: Trench depth: 2 m\./); assert.match(full.work_sequence[1].method, /Test pressure: 10 bar/);
  assert.deepEqual(full.job_data, ["Test pressure: 10 bar", "Trench depth: 2 m"]); assert.equal(full.missing_information.length, 0);
  assert.ok(full.programme && !full.inspection_test_plan && !field.programme && eng.inspection_test_plan.length === 2 && eng.responsibility_matrix.length === 2);
  assert.equal(eng.inspection_test_plan[0].client_point, "H"); assert.deepEqual(flowStages(eng).map(x => x.point), ["H", "S"]);
  full.programme[0].duration_days = "3"; full.programme[1].duration_days = "1";
  assert.deepEqual(programmeRows(full.programme).map(r => [r[5][0], r[6][0]]), [["2027-01-04", "2027-01-06"], ["2027-01-07", "2027-01-07"]]);
  assert.match(fieldParts(field, {}).steps[0][5][0], /^HOLD: Client Inspector/);
});

test("oil and gas works carry their own ticked conditions and stages for the risk assessment", () => {
  for (const w of Object.values(MS_ONLY)) { assert.ok(w.c.length && w.p.includes(0), w.id); assert.ok(MS_STAGES[w.id].length >= 5, w.id); }
});
