import test from "node:test";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { onRequestPost } from "../../functions/api/ai/generate.js";
import { columnWidths, methodClientRows, rebalanceEqualColumns } from "../app/export-layout.js";

const intake = { task: "Replace a pipe flange gasket", location: "Unit 3 pipe rack", work_steps: "Isolate and drain the line\nBreak the flange joint\nFit the new gasket and bolt up" };
const row = st => ({ step: st, method: "The crew completes " + st + " in a controlled order.\n1. Confirm the permit is valid at the work point.\n2. Prove the line is at zero pressure at the gauge.\n3. Loosen the bolts on the far side first.\n4. Record the result.", responsible_role: "Pipe fitter", resources: ["Torque wrench"], prerequisites: ["Permit valid"], permits_isolations: ["Isolation certificate"], hazards_controls: ["Residual pressure (line contents): double block and bleed; gauge check; stand clear", "Dropped tools (work above ground): tool lanyards; barrier below; hard hats"], hold_points: ["Zero pressure confirmed by the Permit Issuer"], verification: "Signed isolation certificate" });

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
const post = (env, i = intake) => onRequestPost({ env: { SUPABASE_URL: "https://x.supabase.co", SUPABASE_ANON_KEY: "k", ...env }, request: new Request("https://qhseexpert.com/api/ai/generate", { method: "POST", headers: { authorization: "Bearer t", origin: "https://qhseexpert.com" }, body: JSON.stringify({ document_type: "method_statement", organization_id: "o1", intake: i }) }) });
const general = schema => Object.fromEntries(Object.entries(schema.properties).map(([k, v]) => [k, v.type === "array" ? ["Checked item for " + k.replace(/_/g, " ")] : "Written text for " + k.replace(/_/g, " ") + " at Unit 3 pipe rack"]));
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
  assert.ok(calls.length <= 5, "calls: " + calls.length);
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
