import { planUsage } from "./generate.js";
import { MIGRATION_0030 } from "./documents.js";
const H = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" };
const reply = (v, s = 200) => new Response(JSON.stringify(v), { status: s, headers: H });
export async function onRequestGet({ request, env }) {
  if (!env.SUPABASE_URL || !env.SUPABASE_ANON_KEY) return reply({ error: "Not configured." }, 503);
  const auth = request.headers.get("authorization") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  if (!token) return reply({ error: "Sign in required." }, 401);
  const org = new URL(request.url).searchParams.get("organization_id");
  if (!org) return reply({ error: "organization_id required" }, 400);
  try {
    const base = env.SUPABASE_URL.replace(/\/$/, "");
    const u = await fetch(base + "/auth/v1/user", { headers: { apikey: env.SUPABASE_ANON_KEY, authorization: "Bearer " + token } });
    if (!u.ok) return reply({ error: "Session expired." }, 401);
    const p = await planUsage(base, token, env.SUPABASE_ANON_KEY, org);
    return reply({ plans_ready: MIGRATION_0030 || env.AI_MIGRATION_0030 === "yes", plan: p.plan, label: p.label, engine: p.engine, used: p.used, limit: p.limit, period: p.period, premium: p.premium, unlimited: p.unlimited, premium_ready: p.premium && !!env.ANTHROPIC_API_KEY });
  } catch (e) { return reply({ error: e.message || "Error" }, 500); }
}
