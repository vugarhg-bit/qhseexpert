import test from "node:test";
import assert from "node:assert/strict";
import { hsePlan, emergencyPlan, readWorks } from "../../functions/api/ai/plans.js";
import { onRequestPost } from "../../functions/api/ai/generate.js";
import { planModel, planWidths } from "../app/plans.js";
import { PL_SITES, PL_FEATURES, PL_SCENARIOS } from "../app/plans-lists.js";
import { PL_HAVE } from "../app/plans-core.js";
const sc = (title, words) => ({ title, words, F: ["f"], S: ["s"], N: ["n"], K: ["k"], A: ["a"] });
const L = { scenarios: { medical: sc("Injury", ""), confined: sc("Confined", "tank"), water: sc("Water", "overboard"), chemical: sc("Chemical", "acid") }, sites: { construction: { name: "Construction site", scenarios: ["medical"] } }, features: { water: { name: "Water", danger: "d", act: ["a"], scenarios: ["water"] } },
  rules: { order: { title: "Order", permits: "*", words: "", features: [], R: ["r"], I: ["i"], D: ["d"] }, confined: { title: "Confined", permits: "2", words: "", features: [], R: ["r"], I: ["i"], D: ["d"] } },
  hse: { consult: ["c"], fireplan: ["f"], firstaid: ["a", "b", "c"], kpi: [["k", "f", "m"]], waste: [["Metal", "scrap", "tank"], ["Paint", "box", "paint"]], start: ["s"], close: ["c"], policy: ["p"], objectives: [["o", "t", "m"]], roles: [["Manager", "*", "a / b"], ["Permit issuer", "permit", "x"], ["Appointed person", "lift", "x"]], management: [["Permit to work", "Works marked in section 5", "r"]], setup: ["s"], monitoring: [["a", "b", "c", "d"]], monitoring_short: [["a", "b", "c", "d"]], incident: [["a", "b", "c"]], health: [["Noise", "noise", "x / y"]], environment: [["a", "b", "c"]], subcontractors: ["s"], records: [["r", "w"]] },
  erp: { script: [["a", "b"]], protect: [["a", "b", "c", "d"]], special: ["s"], media: ["m"], bombcall: [["q", ""]], h2slevels: [["a", "b"]], levels: [["a", "b", "c", "d"]], team: [["Coordinator", "a / b", "w"], ["Rescue team", "a", "w"]], alarm: ["a", "b"], evacuation: ["e"], equipment: [["Alarm", "r", "c"], ["Rescue equipment", "r", "c"]], training: [["t", "w", "n"]], after: ["a"], review: ["r"] } };
const m = { title: "Tank work", steps: ["a"], ppe: ["Gloves (to be confirmed on site)"], competence: ["Welder (record to be confirmed)"], environmental: [], references: ["X (to be confirmed)", "HSG 1"], profile: { hold_points: ["Gas test"] }, hazards: [{ source: "Gas in the tank", mechanism: "suffocation", consequences: ["Death"], controls: ["Engineering: fan"], L: 3, S: 5, work_step: "a" }] };
const i = { project: "P", plan_site: "construction", document_template_id: "HP-01" }, sec = (p, h) => p.sections.find(s => s.heading.startsWith(h));
test("HSE plan: roles and permits follow the works", () => {
  const p = hsePlan(L, i, [{ id: "tank", permits: [2], m }], new Set()), roles = sec(p, "People").rows.map(r => r.Role); assert.deepEqual(roles, ["Manager", "Permit issuer"]);
  const w = sec(p, "Works,"); assert.match(w.rows[0]["Permits and hold points"], /Confined space entry permit\nHold: Gas test/); assert.ok(sec(p, "Emergencies").rows.some(r => r.Emergency === "Confined")); assert.ok(!sec(p, "Emergencies").rows.some(r => r.Emergency === "Water"));
  const n = p.sections.indexOf(w) + 1; assert.ok(sec(p, "How we control").rows[0].Rule.includes("section " + n)); assert.ok(!/undefined|record to be confirmed|on site\)/.test(JSON.stringify(p))); assert.ok(!p.refs.some(r => /^X/.test(r)));
});
test("site rules follow the permits; waste follows the works", () => { const p = x => hsePlan(L, i, [{ id: "tank", permits: x, m }], new Set()), t = (q, h) => sec(q, h).rows.map(r => Object.values(r)[0]); assert.deepEqual(t(p([]), "Site rules"), ["Order"]); assert.deepEqual(t(p([2]), "Site rules"), ["Order", "Confined"]); assert.deepEqual(t(p([]), "Waste"), ["Metal"]); });
test("what is not in place goes to the action list", () => { const a = x => sec(hsePlan(L, { ...i, plan_have: x }, [{ id: "t", permits: [], m }], new Set()), "Actions").rows.length; assert.equal(a("") - a(Object.keys(PL_HAVE).join("; ")), Object.keys(PL_HAVE).length); });
test("emergency plan: chosen emergencies only; rescue lines only with rescue", () => {
  const p = emergencyPlan(L, { ...i, plan_scenarios: "medical", document_template_id: "EP-01" }); assert.ok(sec(p, "Injury") && !sec(p, "Confined")); assert.ok(!sec(p, "Emergency team").rows.some(r => /Rescue/.test(r.Role)));
  assert.ok(sec(emergencyPlan(L, { ...i, plan_scenarios: "confined", document_template_id: "EP-01" }), "Emergency team").rows.some(r => /Rescue/.test(r.Role)));
  const c = emergencyPlan(L, { ...i, plan_features: "water", document_template_id: "EP-02" }); assert.deepEqual(c.sections.map(s => !!s.new_page), [false, true, true]);
});
test("works from the form are read safely", () => { assert.deepEqual(readWorks("lifting:0,6; lifting:1; <b>:2; roofing:9,3"), [{ id: "lifting", permits: [0, 6] }, { id: "roofing", permits: [3] }]); });
test("widths fill the page; form lists agree with each other", () => {
  const w = planWidths(["a", "b", "c"], [["x", "a long text about something", "y"]], 10700); assert.equal(w.reduce((a, b) => a + b), 10700); assert.ok(w.every(x => x > 0));
  for (const x of [...Object.values(PL_SITES), ...Object.values(PL_FEATURES)]) for (const k of x.scenarios) assert.ok(PL_SCENARIOS[k], k);
  assert.equal(planModel({ title: "T", plan_sections: [{ heading: "H", items: ["", "a"], columns: ["c"], rows: [{ c: "1" }] }] }, {}).sections[0].items.length, 1);
});
test("the new kinds are refused before the database is ready", async () => {
  const old = globalThis.fetch; globalThis.fetch = async u => { u = String(u); const R = b => new Response(JSON.stringify(b)); return u.includes("/auth/") ? R({ id: "u" }) : u.includes("/memberships") ? R([{ role: "admin" }]) : u.includes("is_writable") ? R(true) : R([]); };
  try { const r = await onRequestPost({ env: { SUPABASE_URL: "https://x", AI_TEST_WITHOUT_LIBRARY: "yes", SUPABASE_ANON_KEY: "a", AI: {}, AI_MIGRATION_0030: "no" }, request: new Request("https://q/", { method: "POST", headers: { authorization: "Bearer t" }, body: JSON.stringify({ document_type: "hse_plan", organization_id: "o", intake: {} }) }) }); const { MIGRATION_0030 } = await import("../../functions/api/ai/documents.js"); assert.equal(r.status, MIGRATION_0030 ? 503 : 409); } finally { globalThis.fetch = old; }
});
