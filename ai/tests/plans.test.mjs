import test from "node:test";
import assert from "node:assert/strict";
import { planUsage, AI_PLANS } from "../../functions/api/ai/generate.js";
async function usage(plan, opt) {
  const urls = [], old = globalThis.fetch;
  globalThis.fetch = async u => { urls.push(String(u)); return new Response(JSON.stringify(String(u).includes("ai_org_plans") ? (plan ? [{ plan }] : []) : [])); };
  try { return { p: await planUsage("https://x", "t", "a", "org1", opt), q: urls[1] }; } finally { globalThis.fetch = old; }
}
test("limits of the plans on sale", () => {
  assert.deepEqual(["free", "standard", "premium", "gold"].map(k => [AI_PLANS[k].label, AI_PLANS[k].limit, AI_PLANS[k].premium]), [["Free", 1, false], ["Pro", 20, false], ["Premium", 50, false], ["Gold", 60, true]]);
});
test("Free counts one document of each kind per user, in any company", async () => {
  const { p, q } = await usage(null, { type: "toolbox_talk", userId: "u1" });
  assert.equal(p.limit, 1); assert.match(q, /actor_id=eq\.u1&details->>document_type=eq\.toolbox_talk/); assert.ok(!q.includes("organization_id"));
});
test("paid plans count the company's month", async () => {
  const { q } = await usage("premium", { type: "toolbox_talk", userId: "u1" });
  assert.match(q, /organization_id=eq\.org1&created_at=gte\./); assert.ok(!q.includes("actor_id"));
});
