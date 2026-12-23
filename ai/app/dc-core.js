// Shared by the page and the API worker: counts and gates always follow the current rows.
const S = v => typeof v === "string" ? v.trim() : v === null || v === undefined ? "" : String(v);
export const TENDER = "Before tender submission";
export const GATE = { [TENDER]: "Tender submission gate", "Contract kick-off": "Kick-off", "Before mobilisation": "Mobilisation gate", "Before purchase or delivery": "Purchase or delivery gate", "Before the related activity starts": "Activity gate", "Before testing or start-up": "Testing and start-up gate", "At handover or close-out": "Handover gate", "Before the system goes live": "System launch gate" };
export function summarise(rows) {
  const by = {}, gates = {};
  for (const r of rows) {
    const d = S(r.discipline) || "General", s = by[d] = by[d] || { discipline: d, total: 0, for_approval: 0, for_review: 0, for_information: 0 }, c = S(r.review_class);
    s.total++; if (/^A\b/.test(c)) s.for_approval++; else if (/^R\b/.test(c)) s.for_review++; else s.for_information++;
    const g = GATE[S(r.planned_issue_date)]; if (g) (gates[g] = gates[g] || []).push(r);
  }
  return { register_summary: Object.values(by), release_gates: Object.values(GATE).filter(g => gates[g]).map(g => {
    const a = gates[g], ap = a.filter(r => /^A\b/.test(S(r.review_class))), n = ap.length ? ap : a, due = a.map(r => S(r.needed_by)).filter(Boolean).sort()[0];
    return g + (due ? " (" + due + ")" : "") + ": " + a.length + " document" + (a.length > 1 ? "s" : "") + (ap.length ? ", " + ap.length + " need client approval" : "") + ". Key: " + n.slice(0, 4).map(r => S(r.document_title)).join("; ") + ".";
  }) };
}
// After manual edits: number new rows after their neighbours, keep disciplines together, refresh counts and gates.
export function refreshRegister(doc) {
  if (!doc || !Array.isArray(doc.register_rows)) return doc;
  const rows = doc.register_rows = doc.register_rows.filter(r => r && S(r.document_title)), used = new Set(rows.map(r => S(r.document_number)).filter(Boolean)), order = [];
  for (const r of rows) { r.discipline = S(r.discipline) || "General"; if (!order.includes(r.discipline)) order.push(r.discipline); }
  for (const r of rows) if (!S(r.document_number)) {
    const same = rows.filter(x => x !== r && x.discipline === r.discipline && S(x.document_type) === S(r.document_type) && /\d+$/.test(S(x.document_number))).map(x => S(x.document_number).match(/^(.*?)(\d+)$/));
    if (!same.length) { r.document_number = "To be allocated"; continue; }
    const last = same.sort((a, b) => a[2] - b[2]).pop(); let n = Number(last[2]), v;
    do { v = last[1] + String(++n).padStart(last[2].length, "0"); } while (used.has(v));
    r.document_number = v; used.add(v);
  }
  rows.sort((a, b) => order.indexOf(a.discipline) - order.indexOf(b.discipline));
  return Object.assign(doc, summarise(rows));
}
const iso = v => { const m = S(v).match(/^(\d{4})-(\d{2})-(\d{2})$/); if (!m) return null; const d = new Date(Date.UTC(+m[1], m[2] - 1, +m[3])); return d.toISOString().slice(0, 10) === m[0] ? d : null; };
// Only dates given by the client are used. Submit by = needed by minus two review periods for approval, one for review.
export function planDates(row, dates, days) {
  const need = iso(dates[S(row.planned_issue_date)]); if (!need) return row;
  row.needed_by = need.toISOString().slice(0, 10);
  const k = /^A\b/.test(S(row.review_class)) ? 2 : /^R\b/.test(S(row.review_class)) ? 1 : 0;
  if (days > 0 || !k) row.submit_by = new Date(need - k * (days || 0) * 864e5).toISOString().slice(0, 10);
  return row;
}
export const validDate = v => !!iso(v);
