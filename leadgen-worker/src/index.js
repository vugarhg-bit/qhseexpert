// QHSE Expert Lead Generation Agent — isolated from the certificate service.
// Required secrets: ADMIN_TOKEN, BRAVE_SEARCH_API_KEY, HUNTER_API_KEY
// Required binding: LEADS (Cloudflare KV namespace)
const corsHeaders = (env, origin) => {
  const allowed = [env.SITE || "https://qhseexpert.com", "https://www.qhseexpert.com"];
  const ok = allowed.includes(origin);
  return {
    "Access-Control-Allow-Origin": ok ? origin : (env.SITE || "https://qhseexpert.com"),
    "Access-Control-Allow-Methods": "GET,POST,DELETE,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type,Authorization",
    "Vary": "Origin"
  };
};
const json = (env, req, data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...corsHeaders(env, req.headers.get("Origin") || "") }
});
const clean = (v, n = 120) => String(v ?? "").trim().replace(/[\u0000-\u001f]/g, " ").slice(0, n);
const blockedHosts = new Set(["linkedin.com","facebook.com","instagram.com","youtube.com","x.com","twitter.com","wikipedia.org","crunchbase.com"]);
const domainOf = (raw) => {
  try {
    const u = new URL(raw);
    if (!/^https?:$/.test(u.protocol)) return null;
    const h = u.hostname.toLowerCase().replace(/^www\./, "");
    if (!h || blockedHosts.has(h) || h.includes("..") || h === "localhost" || /^\d{1,3}(\.\d{1,3}){3}$/.test(h) || h.endsWith(".local")) return null;
    return h;
  } catch { return null; }
};
async function authorized(req, env) {
  const token = String(env.ADMIN_TOKEN || "");
  const supplied = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (!token || !supplied) return false;
  const enc = new TextEncoder();
  const hashes = await Promise.all([token, supplied].map(v => crypto.subtle.digest("SHA-256", enc.encode(v))));
  const a = new Uint8Array(hashes[0]), b = new Uint8Array(hashes[1]);
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.min(a.length, b.length); i++) diff |= a[i] ^ b[i];
  return diff === 0;
}
async function braveSearch(env, query, count) {
  const u = new URL("https://api.search.brave.com/res/v1/web/search");
  u.searchParams.set("q", query);
  u.searchParams.set("count", String(count));
  u.searchParams.set("safesearch", "moderate");
  const r = await fetch(u, { headers: { "Accept": "application/json", "X-Subscription-Token": env.BRAVE_SEARCH_API_KEY } });
  if (!r.ok) throw new Error("Search provider returned HTTP " + r.status);
  const data = await r.json();
  return (data.web?.results || []).map(x => ({
    title: clean(x.title, 240), url: clean(x.url, 1000), description: clean(x.description, 500)
  })).filter(x => domainOf(x.url));
}
async function hunterDomainSearch(env, domain) {
  const u = new URL("https://api.hunter.io/v2/domain-search");
  u.searchParams.set("domain", domain);
  u.searchParams.set("limit", "10");
  u.searchParams.set("api_key", env.HUNTER_API_KEY);
  const r = await fetch(u);
  if (!r.ok) return { emails: [], error: "Hunter HTTP " + r.status };
  const data = await r.json();
  const emails = (data.data?.emails || []).filter(e => e.value && !/^(noreply|no-reply|donotreply)@/i.test(e.value)).map(e => ({
    email: clean(e.value, 200).toLowerCase(), type: clean(e.type || "unknown", 30),
    confidence: Number.isFinite(e.confidence) ? e.confidence : null,
    firstName: clean(e.first_name, 80), lastName: clean(e.last_name, 80),
    position: clean(e.position, 120), department: clean(e.department, 80),
    verification: clean(e.verification?.status || "unknown", 40),
    sources: (e.sources || []).slice(0, 5).map(s => ({ uri: clean(s.uri, 1000), extractedOn: clean(s.extracted_on, 40) }))
  }));
  return { emails, organization: clean(data.data?.organization, 200), pattern: clean(data.data?.pattern, 80) };
}
async function runSearch(req, env) {
  const body = await req.json().catch(() => ({}));
  const industry = clean(body.industry || "EPC contractors and oil and gas services", 140);
  const country = clean(body.country || "Azerbaijan", 80);
  const limit = Math.max(1, Math.min(15, Number(body.limit) || 10));
  const query = clean(body.query || (industry + " companies " + country + " official website contact"), 300);
  const results = await braveSearch(env, query, Math.min(20, limit * 2));
  const domains = [], seen = new Set();
  for (const item of results) {
    const domain = domainOf(item.url);
    if (!domain || seen.has(domain)) continue;
    seen.add(domain);
    domains.push({ domain, ...item });
    if (domains.length >= limit) break;
  }
  const leads = [];
  for (const item of domains) {
    const found = await hunterDomainSearch(env, item.domain);
    const relevant = found.emails.filter(e => /qhse|hse|safety|quality|procurement|project|operations|engineering|management/i.test([e.position,e.department].join(" ")));
    const record = {
      id: item.domain, companyDomain: item.domain, companyName: found.organization || item.title,
      country, industry, website: "https://" + item.domain,
      discovery: { title: item.title, description: item.description, sourceUrl: item.url, searchedAt: new Date().toISOString(), query },
      emails: found.emails, relevantContacts: relevant, emailCount: found.emails.length,
      contactCount: relevant.length, emailPattern: found.pattern || "",
      status: found.emails.length ? "emails_found_unverified_or_mixed" : "no_public_email_found",
      lastUpdated: new Date().toISOString()
    };
    await env.LEADS.put("lead:" + item.domain, JSON.stringify(record));
    leads.push(record);
  }
  return { query, country, industry, scannedDomains: domains.length, leads };
}
export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders(env, req.headers.get("Origin") || "") });
    if (url.pathname === "/api/health" && req.method === "GET") {
      return json(env, req, { ok: true, service: "qhseexpert-leadgen", configured: {
        search: !!env.BRAVE_SEARCH_API_KEY, emailDiscovery: !!env.HUNTER_API_KEY,
        storage: !!env.LEADS, adminAuth: !!env.ADMIN_TOKEN
      } });
    }
    if (!url.pathname.startsWith("/api/")) return new Response("QHSE Expert Lead Generation Agent", { status: 200 });
    if (!(await authorized(req, env))) return json(env, req, { error: "Unauthorized" }, 401);
    if (!env.LEADS) return json(env, req, { error: "LEADS KV binding is missing" }, 503);
    try {
      if (url.pathname === "/api/search" && req.method === "POST") {
        if (!env.BRAVE_SEARCH_API_KEY || !env.HUNTER_API_KEY) return json(env, req, { error: "Configure BRAVE_SEARCH_API_KEY and HUNTER_API_KEY Worker secrets first." }, 503);
        return json(env, req, await runSearch(req, env));
      }
      if (url.pathname === "/api/leads" && req.method === "GET") {
        const page = await env.LEADS.list({ prefix: "lead:", limit: 100 });
        const leads = await Promise.all(page.keys.map(async k => JSON.parse(await env.LEADS.get(k.name))));
        leads.sort((a,b) => String(b.lastUpdated).localeCompare(String(a.lastUpdated)));
        return json(env, req, { leads, cursor: page.cursor || null, complete: page.list_complete !== false });
      }
      if (url.pathname === "/api/leads" && req.method === "DELETE") {
        const domain = clean(url.searchParams.get("domain"), 253).toLowerCase().replace(/^www\./, "");
        if (!domain) return json(env, req, { error: "domain is required" }, 400);
        await env.LEADS.delete("lead:" + domain);
        return json(env, req, { deleted: domain });
      }
      return json(env, req, { error: "Not found" }, 404);
    } catch (err) {
      return json(env, req, { error: clean(err?.message || "Internal error", 300) }, 502);
    }
  }
};
