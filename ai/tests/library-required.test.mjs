import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { onRequestPost } from "../../functions/api/ai/generate.js";

// 30.12.2026: a lost library key did not stop the generator, it quietly wrote without the library.
const NEEDS_LIBRARY = ["risk_assessment", "method_statement", "toolbox_talk", "hse_plan", "emergency_plan", "document_control", "iso_audit"];
const BUILT_IN = ["document_review", "incident_report", "legal_register", "gap_analysis", "training_matrix"];
const KEYS = ["AI_MS_KEY_V3", "AI_DC_KEY_V2", "AI_PLANS_KEY"];

async function post(type, keys) {
  const old = globalThis.fetch, saved = [], models = [];
  globalThis.fetch = async (url, opts = {}) => {
    url = String(url); const ok = b => new Response(JSON.stringify(b), { status: 200 });
    if (!url.startsWith("https://db.test")) { models.push(url); return new Response("{}", { status: 500 }); }
    if (url.includes("/auth/v1/user")) return ok({ id: "u1" });
    if (url.includes("/memberships")) return ok([{ role: "admin" }]);
    if (url.includes("org_is_writable")) return ok(true);
    if (url.includes("ai_org_plans")) return ok([{ plan: "pro" }]);
    if (opts.method === "POST") saved.push(url);
    return ok([]);
  };
  try {
    const env = { SUPABASE_URL: "https://db.test", SUPABASE_ANON_KEY: "a", ANTHROPIC_API_KEY: "x", AI: { run: async () => { models.push("workers-ai"); return {}; } }, ...keys };
    const r = await onRequestPost({ env, request: new Request("https://qhseexpert.com/api/ai/generate", { method: "POST", headers: { authorization: "Bearer t" }, body: JSON.stringify({ document_type: type, organization_id: "o1", intake: { library_id: "hot_work", task: "Weld a bracket", project: "Unit 3", location: "Baku", work_steps: "Set up; Weld the bracket" } }) }) });
    return { status: r.status, body: await r.json(), saved, models };
  } finally { globalThis.fetch = old; }
}

const wrong = Object.fromEntries(KEYS.map(k => [k, btoa("w".repeat(32))]));
for (const [what, keys] of [["a missing key", {}], ["a wrong key", wrong]])
  test("no document is written with " + what, async () => {
    for (const type of NEEDS_LIBRARY) {
      const r = await post(type, keys);
      assert.equal(r.status, 503, type + " " + JSON.stringify(r.body).slice(0, 200));
      assert.match(r.body.error, /Nothing was counted/, type);
      assert.deepEqual(r.saved, [], type + " was saved or counted");
      assert.deepEqual(r.models, [], type + " called a model");
    }
  });

test("every document type says which libraries it needs", () => {
  const source = readFileSync("functions/api/ai/generate.js", "utf8");
  const types = [...source.match(/const TYPES = new Set\(\[([^\]]*)\]/)[1].matchAll(/"([a-z_]+)"/g)].map(m => m[1]);
  assert.deepEqual([...types].sort(), [...NEEDS_LIBRARY, ...BUILT_IN].sort());
});

test("the live worker never switches the library check off", () => {
  for (const file of ["ai-worker/wrangler.toml", ".github/workflows/deploy-ai-worker.yml"]) assert.doesNotMatch(readFileSync(file, "utf8"), /AI_TEST_WITHOUT_LIBRARY/, file);
});
