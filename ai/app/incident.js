// Incident investigation report: form, Word and PDF export.
const TYPES = [["near_miss", "Near miss"], ["injury", "Injury or ill health"], ["property", "Damage to plant or property"], ["environment", "Environmental release or spill"], ["vehicle", "Vehicle or mobile plant"], ["fire", "Fire or explosion"]];
const SEV = [["", "Not yet known"], ["none", "No harm or damage"], ["minor", "Minor (first aid)"], ["moderate", "Moderate (medical treatment)"], ["major", "Major (lost time, serious)"], ["fatal", "Fatal or disabling"]];
const CAUSES = [["planning", "No adequate risk assessment or permit"], ["procedure", "Procedure missing or not followed"], ["training", "Not trained"], ["supervision", "Supervision"], ["communication", "Communication / handover"], ["equipment", "Defective or wrong equipment"], ["guard", "Guard or barrier missing"], ["isolation", "Isolation"], ["layout", "Access, lighting, weather, housekeeping"], ["ppe", "Protective equipment"], ["fatigue", "Fatigue or time pressure"]];
const opts = list => list.map(([v, t]) => `<option value="${v}">${t}</option>`).join("");
const field = (label, inner) => `<div class="field"><label>${label}</label>${inner}</div>`;

export function initIncidentForm(root) {
  root.innerHTML = field("What kind of event? *", `<select data-ir="ir_type">${opts(TYPES)}</select>`)
    + field("What happened? *", `<textarea data-ir="ir_what" rows="4" placeholder="Who was doing what, and what went wrong. Only what is known."></textarea>`)
    + field("Date and time", `<input data-ir="ir_when" placeholder="24.12.2026, 14:30">`)
    + field("Place", `<input data-ir="location" placeholder="Workshop, bay 2">`)
    + field("Project / client", `<input data-ir="project">`)
    + field("People involved and witnesses", `<input data-ir="ir_people" placeholder="Roles are enough, names only if needed">`)
    + field("Injury or damage", `<input data-ir="ir_injury">`)
    + field("Actual severity", `<select data-ir="ir_actual">${opts(SEV)}</select>`)
    + field("What could have happened at worst?", `<select data-ir="ir_potential">${opts(SEV)}</select>`)
    + field("Actions already taken", `<textarea data-ir="ir_actions" rows="3" placeholder="One per line"></textarea>`)
    + field("Possible causes (tick what you know)", `<div>${CAUSES.map(([v, t]) => `<label style="display:inline-flex;gap:6px;margin:4px 12px 4px 0"><input type="checkbox" data-ir-cause="${v}" style="width:auto"> ${t}</label>`).join("")}</div>`);
}
export function collectIncident(root) {
  const d = {};
  root.querySelectorAll("[data-ir]").forEach(e => { if (e.value.trim()) d[e.dataset.ir] = e.value.trim(); });
  d.ir_causes = [...root.querySelectorAll("[data-ir-cause]:checked")].map(e => e.dataset.irCause).join("; ");
  return d;
}
export function restoreIncident(root, i) {
  root.querySelectorAll("[data-ir]").forEach(e => { e.value = i[e.dataset.ir] || (e.tagName === "SELECT" ? e.options[0].value : ""); });
  const on = String(i.ir_causes || "").split(/\s*;\s*/);
  root.querySelectorAll("[data-ir-cause]").forEach(e => { e.checked = on.includes(e.dataset.irCause); });
}

const name = k => k.replace(/_/g, " ").replace(/^\w/, c => c.toUpperCase());
// One list of blocks for both exports: {h} heading, {text}, {bullets}, {head, rows} table.
function blocks(o) {
  const out = [{ text: "Report number: " + (o.report_number || "") + "    Project: " + (o.project || "") }];
  for (const [k, v] of Object.entries(o)) {
    if (["title", "report_number", "project"].includes(k)) continue;
    out.push({ h: name(k) });
    if (Array.isArray(v) && v[0] && typeof v[0] === "object") { const keys = Object.keys(v[0]); out.push({ head: keys.map(name), rows: v.map(r => keys.map(x => String(r[x] ?? ""))) }); }
    else if (Array.isArray(v)) out.push({ bullets: v.map(String) });
    else out.push({ text: String(v ?? "") });
  }
  out.push({ h: "Sign-off" }, { head: ["Role", "Name", "Signature", "Date"], rows: [["Investigator", "", "", ""], ["Safety representative", "", "", ""], ["Responsible manager", "", "", ""]] });
  return out;
}
const NOTE = "Draft based on the information supplied. It does not establish fault. Confirm the facts and causes before approval.";

export function buildIncidentDocx(lib, o, accent = "1F4E79") {
  const { Document, Paragraph, TextRun, Table, TableRow, TableCell, WidthType } = lib;
  const p = (t, x = {}) => new Paragraph({ spacing: { before: x.before ?? 40, after: 40 }, keepNext: !!x.keepNext, children: [new TextRun({ text: t, bold: x.bold, size: x.size || 18, color: x.color, font: "Arial" })] });
  const body = [p(o.title || "Incident Investigation Report", { bold: true, size: 30, color: accent })];
  for (const b of blocks(o)) {
    if (b.h) body.push(p(b.h, { bold: true, size: 22, color: accent, before: 160, keepNext: true }));
    else if (b.text !== undefined) body.push(p(b.text));
    else if (b.bullets) body.push(...b.bullets.map(t => p("• " + t)));
    else body.push(new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: [b.head, ...b.rows].map((r, i) => new TableRow({ tableHeader: !i, cantSplit: true, children: r.map(c => new TableCell({ shading: i ? undefined : { fill: "D9E2F3" }, margins: { left: 80, right: 80 }, children: [p(c, { bold: !i, size: 16 })] })) })) }));
  }
  body.push(p(NOTE, { size: 14, color: "666666", before: 200 }));
  return new Document({ sections: [{ properties: { page: { margin: { top: 800, bottom: 800, left: 800, right: 800 } } }, children: body }] });
}
export function buildIncidentPdf(jsPDF, autoTable, o, accent = "1F4E79") {
  const pdf = new jsPDF({ unit: "mm", format: "a4" }), M = 12, W = 186, rgb = [0, 2, 4].map(i => parseInt(accent.slice(i, i + 2), 16));
  let y = 16;
  const write = (t, size, bold, color = 30) => { pdf.setFont("helvetica", bold ? "bold" : "normal"); pdf.setFontSize(size); Array.isArray(color) ? pdf.setTextColor(...color) : pdf.setTextColor(color); for (const line of pdf.splitTextToSize(t, W)) { if (y > 282) { pdf.addPage(); y = 16; } pdf.text(line, M, y); y += size * 0.45; } y += 1; };
  write(o.title || "Incident Investigation Report", 14, true, rgb);
  for (const b of blocks(o)) {
    if (b.h) { y += 3; if (y > 260) { pdf.addPage(); y = 16; } write(b.h, 11, true, rgb); }
    else if (b.text !== undefined) write(b.text, 9);
    else if (b.bullets) b.bullets.forEach(t => write("• " + t, 9));
    else { autoTable(pdf, { startY: y, head: [b.head], body: b.rows, margin: { left: M, right: M }, styles: { font: "helvetica", fontSize: 7.5, cellPadding: 1.5 }, headStyles: { fillColor: rgb } }); y = pdf.lastAutoTable.finalY + 4; }
  }
  y += 3; write(NOTE, 7, false, 110);
  return pdf;
}
