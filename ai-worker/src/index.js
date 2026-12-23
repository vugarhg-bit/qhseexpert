import { onRequestGet as configGet } from "../../functions/api/config.js";
import { onRequestPost as generatePost } from "../../functions/api/ai/generate.js";
import { onRequestGet as planGet } from "../../functions/api/ai/plan.js";
import { onRequest as documentsRequest } from "../../functions/api/ai/documents.js";

const ALLOWED_ORIGINS = new Set(["https://qhseexpert.com", "https://www.qhseexpert.com"]);
function corsHeaders(origin) {
  const headers = new Headers({
    "access-control-allow-methods": "GET, POST, PATCH, OPTIONS",
    "access-control-allow-headers": "Authorization, Content-Type",
    "access-control-max-age": "86400",
    "vary": "Origin"
  });
  if (ALLOWED_ORIGINS.has(origin)) headers.set("access-control-allow-origin", origin);
  return headers;
}
function withCors(response, origin) {
  const headers = new Headers(response.headers);
  for (const [key, value] of corsHeaders(origin)) headers.set(key, value);
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}
const notFound = () => new Response(JSON.stringify({ error: "Not found" }), {
  status: 404,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
});

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const origin = request.headers.get("origin") || "";
    if (origin && !ALLOWED_ORIGINS.has(origin)) {
      return new Response(JSON.stringify({ error: "Origin not allowed" }), {
        status: 403, headers: { "content-type": "application/json; charset=utf-8" }
      });
    }
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders(origin) });
    const context = { request, env, params: {}, data: {}, waitUntil: promise => ctx.waitUntil(promise) };
    let response;
    if (url.pathname === "/api/config" && request.method === "GET") response = await configGet(context);
    else if (url.pathname === "/api/ai/generate" && request.method === "POST") response = await generatePost(context);
    else if (url.pathname === "/api/ai/plan" && request.method === "GET") response = await planGet(context);
    else if (url.pathname === "/api/ai/documents") response = await documentsRequest(context);
    else response = notFound();
    return withCors(response, origin);
  }
};
