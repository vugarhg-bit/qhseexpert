import test from "node:test";
import assert from "node:assert/strict";
import { onRequestPost } from "../../functions/api/ai/generate.js";

const intake = { work_confirmed: "yes", task: "Pipe flange replacement", project: "North Field Platform Upgrade Project, client Example Oil", location: "Platform deck", work_steps: "Isolate line; Remove flange", people: "2 fitters", equipment: "Torque wrench", conditions: "Daylight", emergency: "Muster A", risk_matrix: "5x5 company matrix" };
const scen = (step, ctl) => ({ work_step: step, hazard_category: "Energy", hazard_source: "Residual pressure", exposure_mechanism: "Release on flange break", persons_exposed: ["Fitter"], potential_consequences: ["Injury"], existing_controls: ["None confirmed"], initial_risk: "pending", additional_controls: [ctl], control_owner: "Supervisor", action_due: "Before work", verification: "PTW check", residual_risk: "pending" });
const base = { title: "RA", scope: "Flange replacement", risk_matrix: "5x5", work_steps: [{ step: "Isolate line" }, { step: "Remove flange" }], assumptions: ["a"], missing_information: [], review_checks: ["r"], life_saving_rules_screen: ["x"], process_safety_considerations: ["x"], simops_interfaces: ["x"], environmental_controls: ["x"], stop_work_triggers: ["x"], references_and_basis: ["x"] };
const weak = { ...base, hazard_scenarios: [scen("Isolate line", "be careful"), scen("Remove flange", "use PPE"), scen("Remove flange", "toolbox talk")] };
const good = { ...base, hazard_scenarios: [scen("Isolate line", "Double block and bleed isolation with zero-energy verification by the PTW issuer before breaking containment"), scen("Remove flange", "Install physical barrier and exclusion zone; bleed and gas test before breaking flange"), scen("Remove flange", "Mechanical lifting plan with tag line control and drop zone barrier")] };

test("weak first draft is repaired by the review pass", async () => {
  let calls = 0;
  globalThis.fetch = async (url, opts) => {
    url = String(url);
    const ok = b => new Response(JSON.stringify(b), { status: 200 });
    if (url.includes("/auth/v1/user")) return ok({ id: "u1" });
    if (url.includes("/memberships")) return ok([{ role: "admin" }]);
    if (url.includes("org_is_writable")) return ok(true);
    if (url.includes("select=id&event_type")) return ok([]);
    if (url.includes("/ai_documents")) return ok([{ id: "d1" }]);
    return ok([{ id: "x" }]);
  };
  const env = { SUPABASE_URL: "https://x.supabase.co", AI_TEST_WITHOUT_LIBRARY: "yes", SUPABASE_ANON_KEY: "k", AI: { run: async (m, args) => { const t = JSON.stringify(args); if (t.includes("EXPANSION TASK") || t.includes("STEP TASK")) return { response: JSON.stringify({ hazard_scenarios: [] }) }; if (t.includes("PART TASK")) return { response: JSON.stringify(weak) }; calls++; return { response: JSON.stringify(good) }; } } };
  const req = new Request("https://qhseexpert.com/api/ai/generate", { method: "POST", headers: { authorization: "Bearer t", origin: "https://qhseexpert.com" }, body: JSON.stringify({ document_type: "risk_assessment", organization_id: "o1", intake }) });
  const res = await onRequestPost({ request: req, env });
  const body = await res.json();
  assert.equal(calls, 1, "the review pass runs once after the parallel draft");
  assert.notEqual(body.status, "incomplete", JSON.stringify(body.quality_issues));
});

test("clean-up fixes title prefix, empty steps and invented existing controls", async () => {
  const draft = JSON.parse(JSON.stringify(good));
  draft.title = ": Flange RA"; draft.work_steps = [];
  draft.hazard_scenarios[0].existing_controls = ["Non-slip surface coating", "Torque wrench inspection"];
  globalThis.fetch = async url => { url = String(url); const ok = b => new Response(JSON.stringify(b)); if (url.includes("/auth/v1/user")) return ok({ id: "u1" }); if (url.includes("/memberships")) return ok([{ role: "admin" }]); if (url.includes("org_is_writable")) return ok(true); if (url.includes("select=id&event_type")) return ok([]); return ok([{ id: "d1" }]); };
  const env = { SUPABASE_URL: "https://x.supabase.co", AI_TEST_WITHOUT_LIBRARY: "yes", SUPABASE_ANON_KEY: "k", AI: { run: async () => ({ response: JSON.stringify(draft) }) } };
  const req = new Request("https://qhseexpert.com/api/ai/generate", { method: "POST", headers: { authorization: "Bearer t", origin: "https://qhseexpert.com" }, body: JSON.stringify({ document_type: "risk_assessment", organization_id: "o1", intake }) });
  const body = await (await onRequestPost({ request: req, env })).json();
  assert.equal(body.document.title, "Flange RA");
  assert.equal(body.document.work_steps.length, 2);
  const sc = body.document.hazard_scenarios[0];
  assert.ok(!sc.existing_controls.join(" ").includes("Non-slip"));
  assert.ok(sc.additional_controls.join(" ").includes("Non-slip"));
});

test("reasoning model Responses-API output is parsed", async () => {
  globalThis.fetch = async url => { url = String(url); const ok = b => new Response(JSON.stringify(b)); if (url.includes("/auth/v1/user")) return ok({ id: "u1" }); if (url.includes("/memberships")) return ok([{ role: "admin" }]); if (url.includes("org_is_writable")) return ok(true); if (url.includes("select=id&event_type")) return ok([]); return ok([{ id: "d1" }]); };
  let used = "";
  const env = { SUPABASE_URL: "https://x.supabase.co", AI_TEST_WITHOUT_LIBRARY: "yes", SUPABASE_ANON_KEY: "k", AI: { run: async (m) => { used = m; return { output: [{ type: "reasoning", content: [] }, { type: "message", content: [{ type: "output_text", text: JSON.stringify(good) }] }] }; } } };
  const req = new Request("https://qhseexpert.com/api/ai/generate", { method: "POST", headers: { authorization: "Bearer t", origin: "https://qhseexpert.com" }, body: JSON.stringify({ document_type: "risk_assessment", organization_id: "o1", intake }) });
  const body = await (await onRequestPost({ request: req, env })).json();
  assert.match(used, /gpt-oss/);
  assert.equal(body.status, "draft_ready");
});

test("risk assessment needs only task, site and steps; standard matrix and RA-00 are defaults", async () => {
  globalThis.fetch = async url => { url = String(url); const ok = b => new Response(JSON.stringify(b)); if (url.includes("/auth/v1/user")) return ok({ id: "u1" }); if (url.includes("/memberships")) return ok([{ role: "admin" }]); if (url.includes("org_is_writable")) return ok(true); if (url.includes("select=id&event_type")) return ok([]); return ok([{ id: "d1" }]); };
  let sent = "";
  const env = { SUPABASE_URL: "https://x.supabase.co", AI_TEST_WITHOUT_LIBRARY: "yes", SUPABASE_ANON_KEY: "k", AI: { run: async (m, a) => { sent = JSON.stringify(a); return { response: JSON.stringify(good) }; } } };
  const small = { work_confirmed: "yes", task: "Pipe flange replacement", location: "Platform deck", work_steps: "Isolate line; Remove flange" };
  const req = new Request("https://qhseexpert.com/api/ai/generate", { method: "POST", headers: { authorization: "Bearer t", origin: "https://qhseexpert.com" }, body: JSON.stringify({ document_type: "risk_assessment", organization_id: "o1", intake: small }) });
  const body = await (await onRequestPost({ request: req, env })).json();
  assert.notEqual(body.status, "needs_clarification");
  assert.match(sent, /RA-00/);
  assert.match(sent, /Standard 5x5 matrix/);
});

test("reworded step names are linked back to the supplied steps", async () => {
  const draft = JSON.parse(JSON.stringify(good));
  draft.hazard_scenarios[0].work_step = "Isolate the line (PTW)";
  globalThis.fetch = async url => { url = String(url); const ok = b => new Response(JSON.stringify(b)); if (url.includes("/auth/v1/user")) return ok({ id: "u1" }); if (url.includes("/memberships")) return ok([{ role: "admin" }]); if (url.includes("org_is_writable")) return ok(true); if (url.includes("select=id&event_type")) return ok([]); return ok([{ id: "d1" }]); };
  const env = { SUPABASE_URL: "https://x.supabase.co", AI_TEST_WITHOUT_LIBRARY: "yes", SUPABASE_ANON_KEY: "k", AI: { run: async () => ({ response: JSON.stringify(draft) }) } };
  const req = new Request("https://qhseexpert.com/api/ai/generate", { method: "POST", headers: { authorization: "Bearer t", origin: "https://qhseexpert.com" }, body: JSON.stringify({ document_type: "risk_assessment", organization_id: "o1", intake }) });
  const body = await (await onRequestPost({ request: req, env })).json();
  assert.equal(body.document.hazard_scenarios[0].work_step, "Isolate line");
});

test("numeric step references are mapped to the supplied step text", async () => {
  const draft = JSON.parse(JSON.stringify(good));
  draft.hazard_scenarios[0].work_step = "1"; draft.hazard_scenarios[1].work_step = "Step 2"; draft.hazard_scenarios[2].work_step = "2";
  globalThis.fetch = async url => { url = String(url); const ok = b => new Response(JSON.stringify(b)); if (url.includes("/auth/v1/user")) return ok({ id: "u1" }); if (url.includes("/memberships")) return ok([{ role: "admin" }]); if (url.includes("org_is_writable")) return ok(true); if (url.includes("select=id&event_type")) return ok([]); return ok([{ id: "d1" }]); };
  const env = { SUPABASE_URL: "https://x.supabase.co", AI_TEST_WITHOUT_LIBRARY: "yes", SUPABASE_ANON_KEY: "k", AI: { run: async () => ({ response: JSON.stringify(draft) }) } };
  const req = new Request("https://qhseexpert.com/api/ai/generate", { method: "POST", headers: { authorization: "Bearer t", origin: "https://qhseexpert.com" }, body: JSON.stringify({ document_type: "risk_assessment", organization_id: "o1", intake }) });
  const body = await (await onRequestPost({ request: req, env })).json();
  assert.equal(body.status, "draft_ready", JSON.stringify(body.quality_issues));
  assert.equal(body.document.hazard_scenarios[0].work_step, "Isolate line");
});

test("risk ratings are computed from numeric likelihood and severity", async () => {
  const draft = JSON.parse(JSON.stringify(good));
  Object.assign(draft.hazard_scenarios[0], { initial_likelihood: 4, initial_severity: 5, residual_likelihood: 2, residual_severity: 3, initial_risk: "PENDING", residual_risk: "PENDING" });
  globalThis.fetch = async url => { url = String(url); const ok = b => new Response(JSON.stringify(b)); if (url.includes("/auth/v1/user")) return ok({ id: "u1" }); if (url.includes("/memberships")) return ok([{ role: "admin" }]); if (url.includes("org_is_writable")) return ok(true); if (url.includes("select=id&event_type")) return ok([]); return ok([{ id: "d1" }]); };
  const env = { SUPABASE_URL: "https://x.supabase.co", AI_TEST_WITHOUT_LIBRARY: "yes", SUPABASE_ANON_KEY: "k", AI: { run: async () => ({ response: JSON.stringify(draft) }) } };
  const req = new Request("https://qhseexpert.com/api/ai/generate", { method: "POST", headers: { authorization: "Bearer t", origin: "https://qhseexpert.com" }, body: JSON.stringify({ document_type: "risk_assessment", organization_id: "o1", intake }) });
  const body = await (await onRequestPost({ request: req, env })).json();
  assert.match(body.document.hazard_scenarios[0].initial_risk, /^L4 x S5 = 20 \(Intolerable\)/);
  assert.match(body.document.hazard_scenarios[0].residual_risk, /^L2 x S5 = 10 \(High\)/);
});

test("steps with fewer than three hazards are expanded by a focused pass", async () => {
  const draft = JSON.parse(JSON.stringify(good));
  const mk = (st, n) => ({ ...draft.hazard_scenarios[0], work_step: st, hazard_category: "Extra hazard " + n, hazard_source: "src " + n, initial_likelihood: 3, initial_severity: 3, residual_likelihood: 2, residual_severity: 2 });
  let expansionCalls = 0;
  globalThis.fetch = async url => { url = String(url); const ok = b => new Response(JSON.stringify(b)); if (url.includes("/auth/v1/user")) return ok({ id: "u1" }); if (url.includes("/memberships")) return ok([{ role: "admin" }]); if (url.includes("org_is_writable")) return ok(true); if (url.includes("select=id&event_type")) return ok([]); return ok([{ id: "d1" }]); };
  const env = { SUPABASE_URL: "https://x.supabase.co", AI_TEST_WITHOUT_LIBRARY: "yes", SUPABASE_ANON_KEY: "k", AI: { run: async (m, args) => {
    if (JSON.stringify(args).includes("EXPANSION TASK")) { expansionCalls++; const st = JSON.parse(args.input?.[1]?.content?.[0]?.text || args.messages?.[1]?.content || "{}").work_step; return { response: JSON.stringify({ hazard_scenarios: [mk(st, 1), mk(st, 2), mk(st, 3)] }) }; }
    return { response: JSON.stringify(draft) };
  } } };
  const req = new Request("https://qhseexpert.com/api/ai/generate", { method: "POST", headers: { authorization: "Bearer t", origin: "https://qhseexpert.com" }, body: JSON.stringify({ document_type: "risk_assessment", organization_id: "o1", intake }) });
  const body = await (await onRequestPost({ request: req, env })).json();
  assert.ok(expansionCalls >= 1);
  const steps = body.document.work_steps.map(x => x.step);
  for (const st of steps) assert.ok(body.document.hazard_scenarios.filter(x => x.work_step === st).length >= 3, st);
});

test("free plan allows one document and then asks to upgrade", async () => {
  globalThis.fetch = async url => { url = String(url); const ok = b => new Response(JSON.stringify(b)); if (url.includes("/auth/v1/user")) return ok({ id: "u1" }); if (url.includes("/memberships")) return ok([{ role: "admin" }]); if (url.includes("org_is_writable")) return ok(true); if (url.includes("ai_org_plans")) return ok([]); if (url.includes("select=id&event_type")) return ok([{ id: "e1" }]); return ok([{ id: "x" }]); };
  const env = { SUPABASE_URL: "https://x.supabase.co", AI_TEST_WITHOUT_LIBRARY: "yes", SUPABASE_ANON_KEY: "k", AI: { run: async () => ({ response: "{}" }) } };
  const req = new Request("https://qhseexpert.com/api/ai/generate", { method: "POST", headers: { authorization: "Bearer t", origin: "https://qhseexpert.com" }, body: JSON.stringify({ document_type: "risk_assessment", organization_id: "o1", intake }) });
  const res = await onRequestPost({ request: req, env });
  assert.equal(res.status, 402);
  assert.match((await res.json()).error, /free plan/i);
});

test("risk assessment is generated in parallel: one general call plus one call per work step", async () => {
  globalThis.fetch = async url => { url = String(url); const ok = b => new Response(JSON.stringify(b)); if (url.includes("/auth/v1/user")) return ok({ id: "u1" }); if (url.includes("/memberships")) return ok([{ role: "admin" }]); if (url.includes("org_is_writable")) return ok(true); if (url.includes("select=id&event_type")) return ok([]); return ok([{ id: "d1" }]); };
  const seen = { part: 0, step: 0, other: 0 };
  const env = { SUPABASE_URL: "https://x.supabase.co", AI_TEST_WITHOUT_LIBRARY: "yes", SUPABASE_ANON_KEY: "k", AI: { run: async (m, args) => {
    const t = JSON.stringify(args);
    if (t.includes("STEP TASK")) { seen.step++; return { response: JSON.stringify({ hazard_scenarios: good.hazard_scenarios }) }; }
    if (t.includes("PART TASK")) { seen.part++; const d = JSON.parse(JSON.stringify(good)); delete d.hazard_scenarios; return { response: JSON.stringify(d) }; }
    seen.other++; return { response: JSON.stringify(good) };
  } } };
  const req = new Request("https://qhseexpert.com/api/ai/generate", { method: "POST", headers: { authorization: "Bearer t", origin: "https://qhseexpert.com" }, body: JSON.stringify({ document_type: "risk_assessment", organization_id: "o1", intake }) });
  const body = await (await onRequestPost({ request: req, env })).json();
  assert.equal(seen.part, 1);
  assert.equal(seen.step, 2, "one call per work step");
  assert.ok(Array.isArray(body.document.hazard_scenarios) && body.document.hazard_scenarios.length >= 2);
});
