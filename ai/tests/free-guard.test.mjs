import test from "node:test";
import assert from "node:assert/strict";
import { onRequestPost } from "../../functions/api/ai/generate.js";
import { freeKeys } from "../../functions/api/ai/free-guard.js";
const R = (b, s = 200) => new Response(JSON.stringify(b), { status: s });
const env = { SUPABASE_URL: "https://x.supabase.co", SUPABASE_ANON_KEY: "a", AI_TEST_WITHOUT_LIBRARY: "yes", AI: { run: async () => { throw Error("down"); } } };
const req = (headers = {}) => new Request("https://qhseexpert.com/x", { method: "POST", headers: { authorization: "Bearer t", ...headers }, body: JSON.stringify({ document_type: "incident_report", organization_id: "o", device_id: "11111111-2222-3333-4444-555555555555", intake: {} }) });
async function run(verdict) {
  const calls = [], old = globalThis.fetch;
  globalThis.fetch = async (u, o = {}) => { u = String(u);
    if (u.includes("/auth/v1/user")) return R({ id: "u" }); if (u.includes("memberships")) return R([{ role: "admin" }]); if (u.includes("org_is_writable")) return R(true);
    if (u.includes("ai_free_claim")) { calls.push(JSON.parse(o.body)); return R(verdict); }
    return o.method === "POST" ? R([{ id: "d" }]) : R([]); };
  try { const r = await onRequestPost({ env, request: req({ "cf-connecting-ip": "203.0.113.7" }) }); return { status: r.status, body: await r.json(), calls }; } finally { globalThis.fetch = old; }
}
test("a second account is refused on the free plan", async () => {
  for (const verdict of ["device", "email", "network", "disposable"]) {
    const r = await run(verdict);
    assert.equal(r.status, 402); assert.equal(r.calls.length, 1);
  }
});
test("a refused or unfinished document does not use the free claim", async () => {
  const r = await run("ok");
  assert.equal(r.calls.filter(c => c.p_record).length, r.body.status === "draft_ready" ? 1 : 0);
  assert.ok(r.calls[0].p_device && r.calls[0].p_ip);
});
test("one IPv6 /64 is one network", async () => {
  const k = async ip => (await freeKeys(req({ "cf-connecting-ip": ip }), env, null)).ip;
  assert.equal(await k("2001:db8:1:2:aaaa::1"), await k("2001:0db8:0001:0002::9"));
  assert.notEqual(await k("2001:db8:1:2::1"), await k("2001:db8:1:3::1"));
});
