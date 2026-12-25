// "Report an error": the places of a document the user can point at, and the row that is sent. No browser code here (tested in node).
const S = v => String(v ?? "").replace(/\s+/g, " ").trim(), cut = (s, n) => s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s;
const list = v => Array.isArray(v) ? v : [];
export const KINDS = [["unsafe", "Dangerous advice"], ["wrong", "Wrong fact or value"], ["missing", "Something is missing"], ["extra", "Does not belong here"], ["unclear", "Hard to understand"], ["layout", "Form or layout"], ["other", "Other"]];
const WHOLE = { risk_assessment: "Whole document", method_statement: "Whole document" };
// [list in the document, name of one item, fields that can name it]
const ROWS = { hse_plan: [["plan_sections", "Section", ["heading"]]], emergency_plan: [["plan_sections", "Section", ["heading"]]], risk_assessment: [["hazard_scenarios", "Row", ["hazard_source", "hazard", "work_step"]]], method_statement: [["work_sequence", "Stage", ["step"]]], toolbox_talk: [["key_hazards", "Danger", ["hazard"]], ["crew_questions", "Question", ["question"]]], document_review: [["findings", "Finding", ["problem"]]] };
const NAMES = { technical_requirements: "Technical requirements", equipment_schedule: "Equipment", ppe_schedule: "Protective equipment (PPE)", permits_isolations: "Permits and isolations", simops_interfaces: "SIMOPS and interfaces", stop_work_triggers: "Stop work rules", references_and_basis: "References", missing_information: "Points to confirm", assessment_rows: "Assessment table", register_rows: "Register rows" };
const SKIP = new Set(["title", "result", "method_format", "plan_kind", "audit_mode", "file_name", "document_title", "risk_matrix", "work_steps"]);
export function placesOf(content, type) {
  const c = content && typeof content === "object" ? content : {}, out = [WHOLE[type] || "Whole document"], used = new Set();
  for (const [key, word, fields] of ROWS[type] || []) { used.add(key); list(c[key]).forEach((r, i) => { const t = S(fields.map(f => r?.[f]).find(S)); out.push(word + " " + (i + 1) + (t ? ": " + cut(t, 90) : "")); }); }
  for (const [k, v] of Object.entries(c)) if (!used.has(k) && !SKIP.has(k) && (Array.isArray(v) ? v.length : S(v) && typeof v !== "object")) out.push(NAMES[k] || (k[0].toUpperCase() + k.slice(1)).replace(/_/g, " "));
  out.push("Word or PDF file");
  return [...new Set(out)];
}
export function reportRow({ org, doc, place, kind, comment }) {
  const text = String(comment || "").trim();
  if (!org || !doc) throw Error("Open a saved document first.");
  if (!KINDS.some(k => k[0] === kind)) throw Error("Choose what is wrong.");
  if (text.length < 5) throw Error("Write in a few words what is wrong.");
  return { organization_id: org, document_id: doc, place: cut(S(place) || "Whole document", 300), kind, comment: text.slice(0, 2000) };
}
