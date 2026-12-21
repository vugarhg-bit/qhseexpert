import { onRequestGet as configGet } from "../../functions/api/config.js";
import { onRequestPost as generatePost } from "../../functions/api/ai/generate.js";
import { onRequest as documentsRequest } from "../../functions/api/ai/documents.js";

const notFound = () => new Response(JSON.stringify({ error: "Not found" }), {
  status: 404,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
});

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const context = { request, env, params: {}, data: {}, waitUntil: promise => ctx.waitUntil(promise) };

    if (url.pathname === "/api/config" && request.method === "GET") {
      return configGet(context);
    }
    if (url.pathname === "/api/ai/generate" && request.method === "POST") {
      return generatePost(context);
    }
    if (url.pathname === "/api/ai/documents") {
      return documentsRequest(context);
    }
    return notFound();
  }
};
