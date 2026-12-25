// Deployed by Cloudflare Workers Builds from GitHub (root: worker).
// QHSE Expert: automatic certificate registration after payment.
//  POST /checkout  {cert}  -> creates a Polar checkout ($20) that carries the certificate data, returns {url}
//  POST /webhook           -> Polar "order.paid": registers the certificate in KV
//  GET  /cert?id=ID        -> returns the registered certificate (used by /verify/ and the exam page)
import SEALED from "./banks.enc.js";
import { open } from "./vault.js";
import { start, submit } from "./exam.js";

let banks;                                   // decrypted once per Worker instance
const loadBanks = async env => env.BANKS || (banks ||= await open(SEALED, env.BANK_KEY));

// Passes from before the server-side exam (2026-12-25) have no server record; honour them for two weeks.
const LEGACY_LAST_ID_DATE = "20261225", LEGACY_UNTIL = Date.parse("2027-01-09T00:00:00Z");
const isLegacy = id => Date.now() < LEGACY_UNTIL && ID_RE.test(id) && id.split("-").at(-2) <= LEGACY_LAST_ID_DATE;

const ID_RE = /^[A-Z0-9]{2,8}(-[A-Z0-9]{2,12}){1,2}-\d{8}-[A-Z0-9]{4}$/;
const cors = (env, req) => {
  const o = req.headers.get("Origin") || "";
  const ok = o === env.SITE || o === "http://localhost:8000";
  return { "Access-Control-Allow-Origin": ok ? o : env.SITE, "Access-Control-Allow-Methods": "GET,POST,OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "Vary": "Origin" };
};
const json = (env, req, data, status = 200) => new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json", ...cors(env, req) } });
const clip = (s, n) => String(s ?? "").trim().slice(0, n);

async function verifySignature(env, req, body) {
  const id = req.headers.get("webhook-id"), ts = req.headers.get("webhook-timestamp"), sig = req.headers.get("webhook-signature");
  if (!id || !ts || !sig) return false;
  if (Math.abs(Date.now() / 1000 - Number(ts)) > 300) return false;
  // Polar secrets may be used as raw text or as standard-webhooks base64 ("whsec_" + base64); accept both.
  const secret = String(env.POLAR_WEBHOOK_SECRET).trim();
  const keys = [new TextEncoder().encode(secret)];
  try { keys.push(Uint8Array.from(atob(secret.replace(/^whsec_/, "")), c => c.charCodeAt(0))); } catch {}
  const sigs = sig.split(" ").filter(p => p.startsWith("v1,")).map(p => p.slice(3));
  for (const raw of keys) {
    const key = await crypto.subtle.importKey("raw", raw, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
    const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${id}.${ts}.${body}`)));
    if (sigs.includes(btoa(String.fromCharCode(...mac)))) return true;
  }
  return false;
}

// Paid professional courses use their own Polar product (certificate plus course materials).
const COURSE_PRODUCTS = { "QE-IAP-01": "529f1456-6762-461a-9478-e26bc0cfa8f6", "QE-IAE-01": "9076d7df-bedd-41c9-9772-71cdf250a6a3", "QE-IAS-01": "8edc9641-97e6-49d8-89ef-9402b879b570" };

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(env, req) });

    // Safe configuration diagnostic: reports presence only, never secret values.
    if (url.pathname === "/health" && req.method === "GET") {
      let exam = false; try { exam = Object.keys(await loadBanks(env)).length > 0; } catch {}
      const checks = { exam, kv: !!env.CERTS, polarToken: !!env.POLAR_TOKEN, polarWebhookSecret: !!env.POLAR_WEBHOOK_SECRET, certificateProduct: !!env.CERT_PRODUCT_ID };
      return json(env, req, { service: "qhse-certs", ok: Object.values(checks).every(Boolean), checks });
    }

    if ((url.pathname === "/exam/start" || url.pathname === "/exam/submit") && req.method === "POST") {
      let b; try { b = await req.json(); } catch { return json(env, req, { error: "bad json" }, 400); }
      const [data, status] = url.pathname === "/exam/start" ? await start(env, await loadBanks(env), b || {}) : await submit(env, b || {});
      return json(env, req, data, status);
    }

    if (url.pathname === "/checkout" && req.method === "POST") {
      let c; try { c = (await req.json()).cert; } catch { return json(env, req, { error: "bad json" }, 400); }
      // Payment is offered only for an exam passed on this server: course, date and score come from that record.
      const passed = await env.CERTS.get("pass:" + clip(c?.id, 40).toUpperCase());
      const registered = !passed && await env.CERTS.get("cert:" + clip(c?.id, 40).toUpperCase());
      if (registered) return json(env, req, { registered: true, verify: `${env.SITE}/verify/?id=${clip(c.id, 40).toUpperCase()}` });
      if (!passed && !isLegacy(clip(c?.id, 40).toUpperCase())) return json(env, req, { error: "no passed exam for this number" }, 403);
      if (passed) {
        const p = JSON.parse(passed);
        c = { ...p, name: clip(c?.name, 120) || p.name, company: clip(c?.company, 120), email: clip(c?.email, 160) || p.email };
      }
      const cert = { id: clip(c?.id, 40).toUpperCase(), name: clip(c?.name, 120), company: clip(c?.company, 120), email: clip(c?.email, 160),
        course: clip(c?.course, 160), code: clip(c?.code, 30), date: clip(c?.date, 10), score: clip(c?.score, 10), lang: ["ru", "az"].includes(c?.lang) ? c.lang : "" };
      if (!ID_RE.test(cert.id) || cert.name.length < 3 || !/^\S+@\S+\.\S+$/.test(cert.email) || !/^\d{4}-\d{2}-\d{2}$/.test(cert.date) || !cert.course)
        return json(env, req, { error: "invalid certificate data" }, 400);
      if (await env.CERTS.get("cert:" + cert.id)) return json(env, req, { registered: true, verify: `${env.SITE}/verify/?id=${cert.id}` });
      const r = await fetch(env.POLAR_API + "/v1/checkouts/", { method: "POST",
        headers: { "Authorization": "Bearer " + String(env.POLAR_TOKEN).trim(), "Content-Type": "application/json", "User-Agent": "qhse-certs-worker/1.0" },
        body: JSON.stringify({ products: [COURSE_PRODUCTS[cert.code] || env.CERT_PRODUCT_ID], customer_email: cert.email, customer_name: cert.name,
          success_url: `${env.SITE}/verify/?id=${cert.id}&paid=1`, allow_discount_codes: false,
          metadata: Object.fromEntries(Object.entries({ cert_id: cert.id, name: cert.name, company: cert.company, course: cert.course, code: cert.code, lang: cert.lang, date: cert.date, score: cert.score }).filter(([, v]) => v)) }) });
      if (!r.ok) { console.log("polar checkout", r.status, (await r.text()).slice(0, 300)); return json(env, req, { error: "checkout failed", status: r.status }, 502); }
      const co = await r.json();
      return json(env, req, { url: co.url });
    }

    if (url.pathname === "/webhook" && req.method === "POST") {
      const body = await req.text();
      if (!(await verifySignature(env, req, body))) return new Response("bad signature", { status: 401 });
      const ev = JSON.parse(body);
      if (ev.type === "order.paid") {
        const m = ev.data?.metadata || ev.data?.checkout?.metadata || {};
        const id = String(m.cert_id || "").toUpperCase();
        if (ID_RE.test(id) && !(await env.CERTS.get("cert:" + id))) {
          await env.CERTS.put("cert:" + id, JSON.stringify({ id, name: m.name, company: m.company || "", course: m.course, code: m.code || "", date: m.date, score: m.score || "", lang: m.lang || "", paid_at: new Date().toISOString(), order: ev.data?.id }));
          // Best-effort e-mail with the certificate link, so the buyer keeps it even if the success page was closed.
          // Needs the RESEND_API_KEY secret; without it nothing is sent. A failure never breaks the webhook.
          try {
            const to = ev.data?.customer?.email;
            if (env.RESEND_API_KEY && to && /^\S+@\S+\.\S+$/.test(to)) {
              const link = `${env.SITE}/verify/?id=${id}`;
              const text = `Hello,\n\nThank you for your payment. Your certificate has been registered and is ready.\n\nCertificate: ${m.course}\nName on certificate: ${m.name}\nCertificate No.: ${id}\n\nTo get your official certificate (PDF):\n1. Open ${link}\n2. Click "Check", then "Print / save official certificate (PDF)".\n\nAnyone can verify the certificate at qhseexpert.com/verify using this number.\n\nIf anything is wrong with the name or the certificate, reply to this email and we will fix it.\n\nQHSE Expert\ninfo@qhseexpert.com`;
              const r = await fetch("https://api.resend.com/emails", { method: "POST",
                headers: { "Authorization": "Bearer " + String(env.RESEND_API_KEY).trim(), "Content-Type": "application/json" },
                body: JSON.stringify({ from: "QHSE Expert <info@qhseexpert.com>", to: [to], reply_to: "info@qhseexpert.com", subject: "Your QHSE Expert certificate is registered and ready", text }) });
              if (!r.ok) console.log("resend", r.status, (await r.text()).slice(0, 200));
            }
          } catch (e) { console.log("certificate email failed", String(e)); }
        }
      }
      return new Response("ok");
    }

    if (url.pathname === "/cert" && req.method === "GET") {
      const id = (url.searchParams.get("id") || "").toUpperCase();
      if (!ID_RE.test(id)) return json(env, req, { error: "not found" }, 404);
      const v = await env.CERTS.get("cert:" + id);
      if (!v) return json(env, req, { error: "not found" }, 404);
      const { id: i, name, company, course, code, date, score, lang } = JSON.parse(v);
      return json(env, req, { id: i, name, company, course, code, date, score, lang });
    }
    return new Response("QHSE Expert certificates", { status: 200 });
  }
};
