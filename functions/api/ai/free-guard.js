// The free plan is one document of each kind per PERSON, not per account. A second account is recognised
// by the same browser (device id), the same mailbox written differently, or the same network.
// Only hashes are stored. The rules live in the database: ai/migrations/2026-12-30-free-claims.sql.
const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");

async function hmac(secret, text) {
  const e = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", e.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", key, e.encode("free-claim:" + text)));
}

// IPv6 users get a new address all the time inside one /64, so only that part counts.
function network(ip) {
  if (!ip.includes(":")) return ip;
  const [head, tail = ""] = ip.toLowerCase().split("::");
  const h = head ? head.split(":") : [], t = tail ? tail.split(":") : [];
  const all = ip.includes("::") ? [...h, ...Array(Math.max(0, 8 - h.length - t.length)).fill("0"), ...t] : h;
  return all.slice(0, 4).map(x => x.replace(/^0+(?=.)/, "")).join(":");
}

export async function freeKeys(request, env, deviceId) {
  const secret = env.AI_MS_LIBRARY_KEY || env.SUPABASE_ANON_KEY;
  const device = typeof deviceId === "string" && /^[0-9a-f-]{16,64}$/i.test(deviceId) ? deviceId.toLowerCase() : "";
  const ip = (request.headers.get("cf-connecting-ip") || "").trim();
  return { device: device ? await hmac(secret, "device:" + device) : null, ip: ip ? await hmac(secret, "ip:" + network(ip)) : null };
}

export const FREE_BLOCKED = {
  device: "A free document of this kind was already made on this device with another account.",
  email: "A free document of this kind was already made with this e-mail address.",
  network: "The free documents of this kind available from your network have been used.",
  disposable: "The free plan is not available for temporary e-mail addresses."
};
