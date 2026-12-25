import test from "node:test";
import assert from "node:assert/strict";
import { onRequestPost } from "../../functions/api/ai/generate.js";
import { refreshReview, checkQuotes, CRITERIA, pageFrame } from "../app/review-core.js";
import { buildAssessment } from "../../functions/api/ai/assess-library.js";
const TEXT = "Hot Work Procedure. 3.1 The supervisor may start work before the permit is signed. SECRETMARK " + "Fire watch stays for thirty minutes. ".repeat(400) + " LASTWORDS";
const answer = () => ({ document_title: "Hot Work Procedure", what_it_is: "A procedure", summary: "Weak.", strengths: ["Fire watch"], criteria: Object.keys(CRITERIA).map(key => ({ key, score: 4, reason: "r" })), findings: [{ priority: "Low", place: "1", quote: "words that are not there", problem: "p2", why: "w", suggestion: "s", reference: "" }, { priority: "Critical", place: "3.1", quote: "may start work before the permit is signed", problem: "p1", why: "w", suggestion: "s", reference: "" }], missing_content: [], simplify: [], next_steps: ["x"], questions: [] });
const intake = { review_file: "hw.docx", review_text: TEXT, review_kind: "Procedure", review_against: "ISO 45001:2018", review_consent: "yes" };
async function run({ product, change = {}, claude, key = "k" }) {
  const calls = [], old = globalThis.fetch, R = (b, s = 200) => new Response(JSON.stringify(b), { status: s });
  globalThis.fetch = async (u, o = {}) => { u = String(u); calls.push({ u, body: o.body || "" });
    if (u.includes("anthropic")) return claude ? claude() : R({ stop_reason: "tool_use", content: [{ type: "tool_use", input: answer() }], usage: {} });
    if (u.includes("/auth/v1/user")) return R({ id: "u" }); if (u.includes("memberships")) return R([{ role: "admin" }]); if (u.includes("org_is_writable")) return R(true);
    if (u.includes("ai_org_plans")) return R(product ? [{ plan: product }] : []); if (o.method === "POST") return R([{ id: "d1" }]); return R([]); };
  try { const env = { SUPABASE_URL: "https://x.supabase.co", SUPABASE_ANON_KEY: "a", ANTHROPIC_API_KEY: key, AI: { run: async () => { calls.push({ u: "workers-ai", body: "" }); return {}; } } };
    const r = await onRequestPost({ env, request: new Request("https://qhseexpert.com/api/ai/generate", { method: "POST", headers: { authorization: "Bearer t" }, body: JSON.stringify({ document_type: "document_review", organization_id: "o", intake: { ...intake, ...change } }) }) }); return { s: r.status, b: await r.json(), calls }; } finally { globalThis.fetch = old; }
}
const ai = r => r.calls.filter(c => /anthropic|workers-ai/.test(c.u)), saved = r => r.calls.filter(c => c.u.includes("ai_document") && c.body);
test("Free, Pro and Premium are refused by the server; no model is called, nothing is saved", async () => {
  for (const product of [null, "standard", "premium"]) { const r = await run({ product }); assert.equal(r.s, 403); assert.equal(r.b.pro_only, true); assert.match(r.b.error, /only on the Gold plan/); assert.equal(ai(r).length, 0); assert.equal(saved(r).length, 0); }
});
test("Pro: the whole text reaches Claude, but is not stored", async () => {
  for (const product of ["gold", "pro15", "pro", "pro50", "pro100"]) { const r = await run({ product }); assert.equal(r.s, 200, JSON.stringify(r.b)); assert.equal(ai(r).length, 1); assert.ok(ai(r)[0].body.includes("LASTWORDS")); assert.equal(saved(r).length, 3); assert.ok(!saved(r).some(c => /SECRETMARK|LASTWORDS/.test(c.body))); assert.equal(r.b.document.findings[0].priority, "Critical"); }
});
test("no consent, empty file, Claude failure or missing key: clear error, no fallback engine, nothing counted", async () => {
  const bad = () => new Response("{}", { status: 529 }), short = () => new Response(JSON.stringify({ stop_reason: "max_tokens", content: [{ type: "tool_use", input: answer() }] }));
  for (const [o, code] of [[{ change: { review_consent: "" } }, 422], [{ change: { review_text: "a" } }, 422], [{ claude: bad }, 502], [{ claude: short }, 502], [{ key: "" }, 503]]) { const r = await run({ product: "pro", ...o }); assert.equal(r.s, code); assert.ok(r.b.error); assert.equal(saved(r).length, 0); assert.ok(!r.calls.some(c => c.u === "workers-ai")); }
});
test("score: weights, order of findings, a critical point caps the result", () => {
  const d = refreshReview(answer()); assert.equal(d.findings[0].priority, "Critical"); assert.equal(d.result.score, 59);
  d.findings[0].status = "Done"; refreshReview(d); assert.equal(d.result.score, 80); assert.equal(d.result.done, 1);
});
test("a quotation that is not in the file is removed", () => { const d = answer(); assert.equal(checkQuotes(d, TEXT), 1); assert.equal(d.findings[0].quote, ""); assert.ok(d.findings[1].quote); });
test("ISO assistant: ticked problems raise priority and show a contradiction", () => {
  const D = { calibration: ["Calibration register", "Q", 4], policy: ["Policy", "Q", 1] }, lib = { docs: D, aud: { TM: "x" }, profiles: [], core: Object.keys(D).map(d => ({ c: [["Q", "1"]], a: "TM", d, m: 1, q: "?", e: "Papers", g: "G" })), guide: Object.fromEntries(Object.keys(D).map(d => [d, { f: "S", good: "g", why: "w", do: ["a", "b", "c", "d"] }])) };
  const go = a => buildAssessment(lib, { project: "C", au_standards: "9001", au_answers: a, au_problems: "instruments", au_lead: "nobody" }, new Date("2026-12-23")).doc;
  assert.match(go("calibration=used; policy=no").assessment_rows.find(r => r.key === "calibration").situation, /You told us/); assert.ok(go("calibration=proven; policy=no").missing_information.some(x => x.includes("Check which is true"))); assert.match(go("policy=no; calibration=no").what_is_better.join(" "), /Name one responsible person/);
});
test("number and revision in the page header are read, once, and a repeated criterion counts once", () => {
  const h = '<w:hdr><w:p><w:r><w:t>Doc. No.: HSE-PR-04</w:t></w:r><w:r><w:tab/><w:t xml:space="preserve">Rev. 2 &amp; approved</w:t></w:r></w:p><w:p></w:p></w:hdr>';
  assert.equal(pageFrame([h, h]), "[Page header and footer]\nDoc. No.: HSE-PR-04 Rev. 2 & approved\n[Document text]\n"); assert.equal(pageFrame([]), "");
  const d = answer(); d.findings = []; d.criteria.push({ ...d.criteria[0], score: 1 }); refreshReview(d); assert.equal(d.criteria.length, 9); assert.equal(d.result.score, 80);
});
