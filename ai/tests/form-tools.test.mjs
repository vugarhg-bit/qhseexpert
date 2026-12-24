import test from "node:test";
import assert from "node:assert/strict";
import { findWorks, matchDoc, splitPlace, splitTicks } from "../app/form-tools.js";
import { onRequest } from "../../functions/api/ai/documents.js";
const W = [{ id: "lifting", name: "Lifting operation (crane / hoist / rigging)" }, { id: "hot_work", name: "Hot work: welding or cutting" }, { id: "overhead_crane_maintenance", name: "Overhead crane maintenance", group: "Industrial maintenance" }, { id: "painting_blasting", name: "Painting / abrasive blasting" }];
test("work search: English, Russian and Azerbaijani words", () => {
  assert.equal(findWorks(W, "overhead crane")[0].id, "overhead_crane_maintenance"); assert.deepEqual(findWorks(W, "сварка").map(x => x.id), ["hot_work"]);
  assert.deepEqual(findWorks(W, "rəngləmə").map(x => x.id), ["painting_blasting"]); assert.equal(findWorks(W, "zzz").length, 0); assert.equal(findWorks(W, "").length, 0); assert.equal(findWorks(W, "(crane").length, 2);
});
test("library search looks at the site, the project and the kind", () => {
  const d = { title: "Risk Assessment - Flange", document_type: "risk_assessment", intake: { project: "North Field", location: "Deck 2" } };
  assert.ok(matchDoc(d, "north deck", "")); assert.ok(!matchDoc(d, "south", "")); assert.ok(!matchDoc(d, "", "method_statement"));
});
test("a saved place and saved ticks go back to the form", () => {
  const P = ["Offshore platform / FPSO", "Workshop / fabrication yard"]; assert.deepEqual(splitPlace("Bay 4 (workshop)", P), ["Bay 4", P[1]]); assert.deepEqual(splitPlace(P[0], P), ["", P[0]]); assert.deepEqual(splitPlace("Unit 5 (north)", P), ["Unit 5 (north)", ""]);
  assert.deepEqual(splitTicks("Noise; Ice on the road", ["Noise"]), [["Noise"], "Ice on the road"]);
});
const call = async (method, url, body, { ready = "yes", role = "admin", doc = {} } = {}) => {
  const old = globalThis.fetch, calls = []; globalThis.fetch = async (u, o = {}) => { u = String(u); calls.push([o.method || "GET", u, o.body]); const R = b => new Response(JSON.stringify(b)); if (u.includes("/auth/")) return R({ id: "u" }); if (u.includes("/memberships")) return R([{ role }]); return R([{ id: "d", organization_id: "o", status: "draft", revision: 1, project: "P", ...doc }]); };
  try { const r = await onRequest({ env: { SUPABASE_URL: "https://x", SUPABASE_ANON_KEY: "a", AI_MIGRATION_0030: ready }, request: new Request("https://q/api/ai/documents" + url, { method, headers: { authorization: "Bearer t" }, ...(body ? { body: JSON.stringify(body) } : {}) }) }); return { s: r.status, b: await r.json(), calls }; } finally { globalThis.fetch = old; }
};
test("the library list has no document text and works before the migration", async () => {
  const a = await call("GET", "?organization_id=o&list=1", null, { ready: "" }); assert.equal(a.s, 200); assert.ok(!a.calls.some(c => /generated_content|deleted_at/.test(c[1]))); assert.equal(a.b.can_delete, false); assert.equal(a.b.documents[0].intake.project, "P");
  assert.ok((await call("GET", "?organization_id=o&list=1")).calls.some(c => c[1].includes("deleted_at=is.null")));
});
test("deleting: mark first, then forever; approved only by an administrator", async () => {
  const del = (action, x) => call("POST", "", { action, document_id: "d" }, x);
  assert.equal((await del("delete", { ready: "" })).s, 409); assert.equal((await del("delete")).s, 200); assert.equal((await del("delete_forever")).s, 409);
  const f = await del("delete_forever", { doc: { deleted_at: "2026-12-24" } }); assert.equal(f.s, 200); assert.ok(f.calls.some(c => c[0] === "DELETE"));
  assert.equal((await del("delete", { role: "specialist", doc: { status: "approved" } })).s, 403); assert.equal((await del("delete", { role: "worker" })).s, 403);
});
