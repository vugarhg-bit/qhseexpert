// ISO Compliance Assistant: score, counts and first steps always follow the current rows. Shared by the page and the API worker.
const S = v => typeof v === "string" ? v.trim() : v === null || v === undefined ? "" : String(v);
// Short list on the first page: only the first numbered step; the full text stays in the table.
const firstStep = t => String(t || "").trim().split(/\s*\n|\s+(?=2[.)]\s)/)[0].replace(/^1[.)]\s*/, "").trim();
export const VERDICTS = ["Create", "Update", "Improve", "Find out", "Keep"];
const POINTS = { Create: 0, Update: 1, Improve: 2, Keep: 3 };
export const GATES = ["audit", "review", "capa"];
export function refreshAssessment(doc) {
  if (!doc || !Array.isArray(doc.assessment_rows)) return doc;
  const rows = doc.assessment_rows = doc.assessment_rows.filter(r => r && S(r.element));
  for (const r of rows) if (!VERDICTS.includes(S(r.verdict))) r.verdict = "Find out";
  rows.sort((a, b) => VERDICTS.indexOf(a.verdict) - VERDICTS.indexOf(b.verdict) || (Number(a.step) || 9) - (Number(b.step) || 9)); rows.forEach((r, i) => r.no = String(i + 1));
  const n = v => rows.filter(r => r.verdict === v).length, known = rows.filter(r => r.verdict in POINTS), score = known.length ? Math.round(known.reduce((a, r) => a + POINTS[r.verdict], 0) / (known.length * 3) * 100) : 0;
  const need = rows.filter(r => S(r.needed_for_certificate) === "Yes"), weak = need.filter(r => ["Create", "Update", "Find out"].includes(r.verdict)), gate = rows.filter(r => GATES.includes(S(r.key)) && r.verdict !== "Keep");
  const enough = known.length >= rows.length * .7, ready = !weak.length && !gate.length;
  doc.result = { score, answered: known.length, total: rows.length, create: n("Create"), update: n("Update"), improve: n("Improve"), keep: n("Keep"), find_out: n("Find out"),
    stage: !enough ? "Not enough answers for a clear picture" : ready ? "Ready for a gap check on site, then for the certification audit" : score >= 70 ? "The system works; close the remaining points and prove it with records" : score >= 35 ? "A part of the system works; build the missing parts and use them" : "Start with the foundation" };
  doc.certification_view = ready ? ["By your answers nothing blocks a certification audit. Confirm it on site with the gap analysis checklist first."] : ["Do not book the certification audit yet.", ...(weak.length ? [weak.length + " required element" + (weak.length > 1 ? "s are" : " is") + " missing, outdated or unknown: " + weak.map(r => r.element.toLowerCase()).join(", ") + "."] : []), ...(gate.length ? ["Still without proof: " + gate.map(r => r.element.toLowerCase()).join(", ") + ". Auditors normally ask for these before certification."] : [])];
  const order = planRows(doc), open = order.filter(r => r.verdict === "Find out");
  doc.first_steps = [...order.filter(r => r.verdict !== "Find out").slice(0, 5).map(r => r.element + ": " + firstStep(r.recommendation)), ...(open.length ? ["Clear up what you are not sure about: " + open.map(r => r.element.toLowerCase()).join(", ") + "."] : [])];
  return doc;
}
export const planRows = doc => [...(doc.assessment_rows || [])].filter(r => r.verdict !== "Keep").sort((a, b) => (b.urgent === "yes") - (a.urgent === "yes") || (Number(a.step) || 9) - (Number(b.step) || 9) || VERDICTS.indexOf(a.verdict) - VERDICTS.indexOf(b.verdict));
