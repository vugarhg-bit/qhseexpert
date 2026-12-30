import test from "node:test";
import assert from "node:assert/strict";
import { onRequestPost } from "../../functions/api/ai/generate.js";
const R = (b, s = 200) => new Response(JSON.stringify(b), { status: s });
async function run(claude) {
  const limits = [], old = globalThis.fetch;
  globalThis.fetch = async (u, o = {}) => { u = String(u);
    if (u.includes("anthropic")) { const b = JSON.parse(o.body); limits.push(b.max_tokens); return claude(b, limits.length); }
    if (u.includes("/auth/v1/user")) return R({ id: "u" }); if (u.includes("memberships")) return R([{ role: "admin" }]); if (u.includes("org_is_writable")) return R(true); if (u.includes("ai_org_plans")) return R([{ plan: "pro" }]);
    return o.method === "POST" ? R([{ id: "d" }]) : R([]); };
  try { const r = await onRequestPost({ env: { SUPABASE_URL: "https://x.supabase.co", AI_TEST_WITHOUT_LIBRARY: "yes", SUPABASE_ANON_KEY: "a", ANTHROPIC_API_KEY: "k", AI: { run: async () => { throw Error("down"); } } }, request: new Request("https://qhseexpert.com/x", { method: "POST", headers: { authorization: "Bearer t" }, body: JSON.stringify({ document_type: "document_control", organization_id: "o", intake: { project: "Example project", task: "Document register", document_categories: "Plans", document_numbering: "own-1", revision_scheme: "A B C own", approval_workflow: "a; b", document_statuses: "Draft; Approved", register_rows: "Plan A", document_template_id: "DC-01" } }) }) }); return { limits, b: await r.json() }; } finally { globalThis.fetch = old; }
}
test("a cut Claude answer is repeated once with a higher limit, then stops", async () => {
  const { limits, b } = await run(() => R({ stop_reason: "max_tokens", content: [{ type: "tool_use", input: {} }] }));
  assert.ok(limits.length >= 2, JSON.stringify(b)); assert.ok(limits[0] >= 20000); assert.equal(limits[1], 40000); assert.ok(limits.every(l => l <= 40000));
});
test("another Claude error is not repeated", async () => { const { limits } = await run(() => R({}, 529)); assert.ok(limits.every(l => l < 40000)); });
