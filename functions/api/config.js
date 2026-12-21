export async function onRequestGet({ env }) {
  const aiProvider = env.AI ? "cloudflare_workers_ai" : env.OPENAI_API_KEY ? "openai" : null;
  const ready = Boolean(env.SUPABASE_URL && env.SUPABASE_ANON_KEY && aiProvider);
  return new Response(JSON.stringify({
    configured: ready,
    aiProvider,
    supabaseUrl: env.SUPABASE_URL || null,
    supabaseAnonKey: env.SUPABASE_ANON_KEY || null,
    missing: [
      !env.SUPABASE_URL && "SUPABASE_URL",
      !env.SUPABASE_ANON_KEY && "SUPABASE_ANON_KEY",
      !aiProvider && "Workers AI binding or OPENAI_API_KEY"
    ].filter(Boolean)
  }), { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
}
