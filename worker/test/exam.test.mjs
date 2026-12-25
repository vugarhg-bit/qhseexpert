// node worker/test/exam.test.mjs  — exam and payment gate against an in-memory store.
import assert from "node:assert/strict";
import worker from "../src/index.js";
import BANKS from "../src/banks.js";
const kv = new Map();
const env = { SITE: "https://qhseexpert.com", POLAR_API: "https://polar.test", CERT_PRODUCT_ID: "p", POLAR_TOKEN: "t",
  CERTS: { get: async k => kv.get(k) ?? null, put: async (k, v) => void kv.set(k, v), delete: async k => void kv.delete(k) } };
let polar;
globalThis.fetch = async (u, o) => { polar = JSON.parse(o.body); return new Response(JSON.stringify({ url: "https://pay" })); };
const call = async (path, body) => { const r = await worker.fetch(new Request("https://w" + path, { method: "POST", body: JSON.stringify(body) }), env); return [r.status, await r.json()]; };
const who = { slug: "permit-to-work", lang: "en", name: "Test Person", email: "T@x.com" };
const answers = (sid, wrong = 0) => JSON.parse(kv.get("exam:" + sid)).key.map((k, i) => i < wrong ? (k.a + 1) % 4 : k.a);

for (const [key, bank] of Object.entries(BANKS)) {
  const [slug, lang = "en"] = key.split(".");
  const [s, d] = await call("/exam/start", { slug, lang, name: "Test Person", email: `${key}@x.com` });
  assert.equal(s, 200, key); assert.equal(d.questions.length, 20, key);
  assert.ok(d.questions.every(q => Object.keys(q).join() === "q,o"), "no answers sent: " + key);
}
let [, a] = await call("/exam/start", who);
let [s, r] = await call("/exam/submit", { sid: a.sid, answers: answers(a.sid, 5) });
assert.equal(r.pass, false); assert.equal(r.id, ""); assert.ok(r.review.every(x => x.a === undefined && x.why === undefined));
assert.equal((await call("/exam/submit", { sid: a.sid, answers: [] }))[0], 410, "a session is used once");
[, a] = await call("/exam/start", who);
[s, r] = await call("/exam/submit", { sid: a.sid, answers: answers(a.sid, 4) });
assert.equal(r.pass, true); assert.equal(r.score, 16); assert.match(r.id, /^QE-PTW-\d{8}-[A-Z0-9]{4}$/);
assert.equal((await call("/exam/start", who))[0], 429, "two attempts");
assert.equal((await call("/checkout", { cert: { id: "QE-PTW-20261225-AAAA", name: "Fake", email: "f@x.com", course: "Permit to Work", date: "2026-12-25" } }))[0], 403, "forged certificate refused");
[s, r] = await call("/checkout", { cert: { id: r.id, name: "Test Person", email: "t@x.com", course: "Something else", score: "100%" } });
assert.equal(s, 200); assert.equal(polar.metadata.course, "Permit to Work"); assert.equal(polar.metadata.score, "80%");
console.log("exam tests passed,", Object.keys(BANKS).length, "banks");
