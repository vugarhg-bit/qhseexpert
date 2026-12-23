// ISO audit module: result lists, counts and the action plan, shared by the page and the API worker.
const S = v => typeof v === "string" ? v.trim() : v === null || v === undefined ? "" : String(v);
export const RESULTS = {
  gap: ["Not assessed", "Meets", "Partly meets", "Missing", "Not applicable"],
  audit: ["Not assessed", "Conforms", "Major nonconformity", "Minor nonconformity", "Opportunity for improvement", "Not applicable"]
};
export const auditMode = doc => S(doc && doc.audit_mode) === "audit" ? "audit" : "gap";
const OPEN = ["Missing", "Major nonconformity", "Partly meets", "Minor nonconformity", "Opportunity for improvement"];
const PRI = { High: 0, Medium: 1, Low: 2 };
export const isOpen = r => OPEN.includes(S(r.result));
// Only rows with a recorded result count; nothing is scored in advance.
export function summary(doc) {
  const by = [], tot = { area: "Total", total: 0, assessed: 0, ok: 0, open: 0, na: 0 };
  for (const r of doc.checklist_rows || []) {
    const a = S(r.area) || "General"; let s = by.find(x => x.area === a); if (!s) by.push(s = { area: a, total: 0, assessed: 0, ok: 0, open: 0, na: 0 });
    const v = S(r.result); for (const t of [s, tot]) { t.total++; if (v && v !== "Not assessed") t.assessed++; if (v === "Meets" || v === "Conforms") t.ok++; if (isOpen(r)) t.open++; if (v === "Not applicable") t.na++; }
  }
  return { by, tot };
}
export const actionRows = doc => (doc.checklist_rows || []).filter(isOpen).sort((a, b) => (Number(a.step) || 9) - (Number(b.step) || 9) || OPEN.indexOf(S(a.result)) - OPEN.indexOf(S(b.result)) || (PRI[S(a.priority)] ?? 3) - (PRI[S(b.priority)] ?? 3));
export function refreshAudit(doc) {
  if (!doc || !Array.isArray(doc.checklist_rows)) return doc;
  const order = []; doc.checklist_rows = doc.checklist_rows.filter(r => r && S(r.question)); const allowed = RESULTS[auditMode(doc)];
  for (const r of doc.checklist_rows) { r.area = S(r.area) || "General"; if (!order.includes(r.area)) order.push(r.area); if (!allowed.includes(S(r.result))) r.result = "Not assessed"; }
  doc.checklist_rows.sort((a, b) => order.indexOf(a.area) - order.indexOf(b.area)); doc.checklist_rows.forEach((r, i) => r.no = String(i + 1));
  return doc;
}
