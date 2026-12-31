// Server-side exam: the browser gets the questions without the answers, and marking happens here.
//  POST /exam/start  {slug, lang, name, email, company}  -> {sid, questions:[{q, o}]}
//  POST /exam/submit {sid, answers:[n|null]}             -> {score, total, pct, pass, id, date, review:[{ok, a?, why?}]}
export const TOTAL = 20, PASS = 80, MAX_ATTEMPTS = 2, MAX_STARTS_PER_IP = 20;
const SESSION_TTL = 3 * 3600, PASS_TTL = 180 * 86400;

const rand = n => { const x = new Uint32Array(1); crypto.getRandomValues(x); return x[0] % n; };
export function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }

export function paper(bank) {
  const out = [];
  for (const [part, n] of Object.entries(bank.plan)) out.push(...shuffle(bank.questions.filter(q => String(q.part) === part)).slice(0, n));
  return shuffle(out).map(q => { const idx = shuffle(q.o.map((_, i) => i)); return { q: q.q, o: idx.map(i => q.o[i]), a: idx.indexOf(q.a), why: q.why }; });
}

function certId(code) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const tail = Array.from({ length: 4 }, () => chars[rand(chars.length)]).join("");
  return `${code.replace(/-0?\d+$/, "")}-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${tail}`;
}

export async function start(env, banks, body, ip) {
  const slug = String(body.slug || ""), lang = String(body.lang || "en");
  const name = String(body.name || "").trim().slice(0, 120), company = String(body.company || "").trim().slice(0, 120);
  const email = String(body.email || "").trim().toLowerCase().slice(0, 160);
  const bank = banks[lang === "en" ? slug : `${slug}.${lang}`];
  if (!bank) return [{ error: "unknown course" }, 404];
  if (name.length < 3 || !/^\S+@\S+\.\S+$/.test(email)) return [{ error: "invalid name or email" }, 400];
  const key = `attempts:${slug}:${email}`, used = Number(await env.CERTS.get(key)) || 0;
  if (used >= MAX_ATTEMPTS) return [{ error: "attempts" }, 429];
  // The e-mail is not verified, so also cap how many papers one address can draw in a day.
  const ipKey = ip && `ip:${ip}:${new Date().toISOString().slice(0, 10)}`;
  const fromIp = ipKey ? Number(await env.CERTS.get(ipKey)) || 0 : 0;
  if (fromIp >= MAX_STARTS_PER_IP) return [{ error: "attempts" }, 429];
  if (ipKey) await env.CERTS.put(ipKey, String(fromIp + 1), { expirationTtl: 86400 });
  const qs = paper(bank);
  const sid = crypto.randomUUID();
  await env.CERTS.put("exam:" + sid, JSON.stringify({ slug, lang, name, company, email, course: (banks[slug] || bank).title, code: bank.code, key: qs.map(q => ({ a: q.a, why: q.why })) }), { expirationTtl: SESSION_TTL });
  await env.CERTS.put(key, String(used + 1), { expirationTtl: 365 * 86400 });
  return [{ sid, attempt: used + 1, questions: qs.map(({ q, o }) => ({ q, o })) }, 200];
}

export async function submit(env, body) {
  const sid = String(body.sid || "");
  if (!/^[0-9a-f-]{36}$/.test(sid) || !Array.isArray(body.answers)) return [{ error: "bad request" }, 400];
  const raw = await env.CERTS.get("exam:" + sid);
  if (!raw) return [{ error: "session expired" }, 410];
  await env.CERTS.delete("exam:" + sid);
  const s = JSON.parse(raw);
  const ok = s.key.map((k, i) => body.answers[i] === k.a);
  const score = ok.filter(Boolean).length, pct = Math.round(score / s.key.length * 100), pass = pct >= PASS;
  const date = new Date().toISOString().slice(0, 10);
  let id = "";
  if (pass) {
    id = certId(s.code);
    await env.CERTS.put("pass:" + id, JSON.stringify({ id, name: s.name, company: s.company, email: s.email, course: s.course, code: s.code, date, score: pct + "%" }), { expirationTtl: PASS_TTL });
  }
  // Nothing per question after a fail (only the score), so failed attempts cannot be used to collect answers.
  const review = pass ? s.key.map((k, i) => ({ ok: ok[i], a: k.a, why: k.why })) : [];
  return [{ score, total: s.key.length, pct, pass, id, date, review }, 200];
}
