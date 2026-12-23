// Document Review: criteria, score and grouping. The score is always computed here, never taken from the model.
const S = v => typeof v === "string" ? v.trim() : v === null || v === undefined ? "" : String(v);
export const CRITERIA = { purpose: ["Purpose and scope", 1], roles: ["Roles and authority", 1], clarity: ["Clear steps and rules", 2], complete: ["Nothing important missing", 2], standard: ["Fit with the chosen standard or practice", 2], practice: ["Usable in daily work", 2], records: ["Evidence and records", 1], control: ["Number, revision and approval", 1], consistent: ["No contradictions, current references", 1] };
export const PRIORITY = ["Critical", "High", "Medium", "Low"];
export const STATUS = ["Open", "Accepted", "Done", "Rejected"];
export const VERDICT = s => s >= 85 ? "Good document; small corrections only" : s >= 65 ? "Usable after the corrections below" : s >= 40 ? "Needs serious rework before use" : "Do not use it in this form; write it again";
export function refreshReview(d) {
  if (!d || !Array.isArray(d.findings)) return d;
  d.findings = d.findings.filter(f => f && S(f.problem)); for (const f of d.findings) { if (!PRIORITY.includes(S(f.priority))) f.priority = "Medium"; if (!STATUS.includes(S(f.status))) f.status = "Open"; }
  d.findings.sort((a, b) => PRIORITY.indexOf(a.priority) - PRIORITY.indexOf(b.priority)); d.findings.forEach((f, i) => f.no = String(i + 1));
  d.criteria = (d.criteria || []).filter((c, i, l) => c && CRITERIA[c.key] && l.findIndex(x => x?.key === c.key) === i).map(c => ({ ...c, name: CRITERIA[c.key][0], score: Math.min(5, Math.max(1, Math.round(Number(c.score) || 1))) }));
  const w = d.criteria.reduce((a, c) => a + CRITERIA[c.key][1], 0), raw = w ? Math.round(d.criteria.reduce((a, c) => a + c.score * CRITERIA[c.key][1], 0) / w * 20) : 0;
  const live = d.findings.filter(f => f.status !== "Rejected"), crit = live.some(f => f.priority === "Critical" && f.status !== "Done");
  // One critical point is enough to keep a document out of use, whatever the average says.
  const score = crit ? Math.min(raw, 59) : raw;
  d.result = { score, verdict: VERDICT(score), critical: live.filter(f => f.priority === "Critical").length, high: live.filter(f => f.priority === "High").length, other: live.filter(f => ["Medium", "Low"].includes(f.priority)).length, missing: (d.missing_content || []).length, done: d.findings.filter(f => f.status === "Done").length };
  return d;
}
const flat = s => S(s).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
// A quotation stays only when it is really in the document.
export function checkQuotes(d, text) {
  const hay = " " + flat(text) + " "; let lost = 0;
  for (const f of d.findings || []) { const q = flat(f.quote); if (q && !hay.includes(q)) { f.quote = ""; lost++; } }
  return lost;
}
// Page headers and footers of a Word file. They usually hold the number, revision and approval, and the text reader leaves them out.
export function pageFrame(xmls) {
  const seen = new Set(), dec = t => t.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&");
  for (const x of xmls) for (const p of S(x).replace(/<mc:Fallback>[\s\S]*?<\/mc:Fallback>/g, "").split(/<\/w:p>/)) {
    const t = dec([...p.matchAll(/<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>|<w:(?:tab|br)\s*\/>/g)].map(m => m[1] ?? " ").join("")).replace(/\s+/g, " ").trim();
    if (/[\p{L}\p{N}]/u.test(t)) seen.add(t);
  }
  return seen.size ? "[Page header and footer]\n" + [...seen].join("\n") + "\n[Document text]\n" : "";
}
