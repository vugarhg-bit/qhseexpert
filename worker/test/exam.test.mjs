// node worker/test/exam.test.mjs  — exam and payment gate against an in-memory store.
// Uses a made-up bank; with BANK_KEY set it also checks every real bank.
import assert from "node:assert/strict";
import worker from "../src/index.js";
import SEALED from "../src/banks.enc.js";
import { seal, open } from "../src/vault.js";

const fake = { title: "Permit to Work", code: "QE-PTW-01", plan: { 1: 20 },
  questions: Array.from({ length: 40 }, (_, i) => ({ part: 1, q: "q" + i, o: ["a", "b", "c", "d"], a: i % 4, why: "w" })) };
const k = btoa("0123456789abcdef0123456789abcdef");
assert.deepEqual(await open(await seal({ x: fake }, k), k), { x: fake });

const kv = new Map();
const env = { BANKS: { "permit-to-work": fake }, SITE: "https://qhseexpert.com", POLAR_API: "https://polar.test", CERT_PRODUCT_ID: "p", POLAR_TOKEN: "t",
  CERTS: { get: async k => kv.get(k) ?? null, put: async (k, v) => void kv.set(k, v), delete: async k => void kv.delete(k) } };
let polar;
globalThis.fetch = async (u, o) => { polar = JSON.parse(o.body); return new Response(JSON.stringify({ url: "https://pay" })); };
const call = async (path, body) => { const r = await worker.fetch(new Request("https://w" + path, { method: "POST", body: JSON.stringify(body) }), env); return [r.status, await r.json()]; };
const who = { slug: "permit-to-work", lang: "en", name: "Test Person", email: "T@x.com" };
const answers = (sid, wrong = 0) => JSON.parse(kv.get("exam:" + sid)).key.map((k, i) => i < wrong ? (k.a + 1) % 4 : k.a);

let [s, a] = await call("/exam/start", who);
assert.equal(s, 200); assert.equal(a.questions.length, 20);
assert.ok(a.questions.every(q => Object.keys(q).join() === "q,o"), "no answers sent");
let [, r] = await call("/exam/submit", { sid: a.sid, answers: answers(a.sid, 5) });
assert.equal(r.pass, false); assert.equal(r.id, ""); assert.deepEqual(r.review, []); assert.equal(r.score, 15);
assert.equal((await call("/exam/submit", { sid: a.sid, answers: [] }))[0], 410, "a session is used once");
[, a] = await call("/exam/start", who);
[, r] = await call("/exam/submit", { sid: a.sid, answers: answers(a.sid, 4) });
assert.equal(r.pass, true); assert.equal(r.score, 16); assert.match(r.id, /^QE-PTW-\d{8}-[A-Z0-9]{4}$/);
assert.equal((await call("/exam/start", who))[0], 429, "two attempts");

const claim = id => ({ cert: { id, name: "Test Person", email: "t@x.com", course: "Permit to Work", date: "2026-12-25", score: "100%" } });
assert.equal((await call("/checkout", claim("QE-PTW-20270301-AAAA")))[0], 403, "forged certificate refused");
assert.equal((await call("/checkout", claim("QE-PTW-20261220-AAAA")))[0], 403, "no pass record, no certificate, whatever the date");
[s] = await call("/checkout", { cert: { id: r.id, name: "Another Name", email: "t@x.com", course: "Something else", score: "100%" } });
assert.equal(s, 200); assert.equal(polar.metadata.course, "Permit to Work"); assert.equal(polar.metadata.score, "80%"); assert.equal(polar.metadata.name, "Test Person");

const fromIp = n => worker.fetch(new Request("https://w/exam/start", { method: "POST", headers: { "CF-Connecting-IP": "203.0.113.7" }, body: JSON.stringify({ ...who, email: `ip${n}@x.com` }) }), env).then(r => r.status);
for (let n = 0; n < 20; n++) assert.equal(await fromIp(n), 200);
assert.equal(await fromIp(20), 429, "daily cap per address");

if (process.env.BANK_KEY) {
  env.BANKS = await open(SEALED, process.env.BANK_KEY);
  for (const [key, bank] of Object.entries(env.BANKS)) {
    const [slug, lang = "en"] = key.split(".");
    const [st, d] = await call("/exam/start", { slug, lang, name: "Test Person", email: `${key}@x.com` });
    assert.equal(st, 200, key); assert.equal(d.questions.length, 20, key);
    assert.ok(bank.questions.every(q => q.o.length === 4 && q.a >= 0 && q.a < 4 && q.why), key);
  }
  console.log(Object.keys(env.BANKS).length, "real banks checked");
}
console.log("exam tests passed");
