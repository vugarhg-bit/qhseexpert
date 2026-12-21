export async function onRequestGet({ env }) {
  const ready = Boolean(env.SUPABASE_URL && env.SUPABASE_ANON_KEY && env.OPENAI_API_KEY);
  return new Response(JSON.stringify({
    configured: ready,
    supabaseUrl: env.SUPABASE_URL || null,
    supabaseAnonKey: env.SUPABASE_ANON_KEY || null,
    missing: [
      !env.SUPABASE_URL && "SUPABASE_URL",
      !env.SUPABASE_ANON_KEY && "SUPABASE_ANON_KEY",
      !env.OPENAI_API_KEY && "OPENAI_API_KEY"
    ].filter(Boolean)
  }), { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
}
