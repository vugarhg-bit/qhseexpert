// Register of legal and other requirements: form, Word and PDF export (A4 landscape).
const COUNTRIES = [["az", "Azerbaijan (register in Azerbaijani)"], ["uk", "United Kingdom"], ["us", "United States"], ["ru", "Russia (register in Russian)"], ["kz", "Kazakhstan (register in Russian)"], ["uz", "Uzbekistan (register in Russian)"], ["by", "Belarus (register in Russian)"], ["tr", "Turkey"], ["de", "Germany"], ["sa", "Saudi Arabia"], ["ae", "United Arab Emirates"],["eu", "European Union"], ["other", "Another country"]];
const ACTIVITIES = [["construction", "Construction work"], ["height", "Work at height"], ["lifting", "Lifting"], ["excavation", "Excavation"], ["confined", "Confined spaces"], ["hot", "Hot work"], ["electrical", "Electrical work"], ["chemicals", "Chemicals"], ["asbestos", "Asbestos"], ["noise", "Noise"], ["vehicles", "Vehicles and mobile plant"], ["manual", "Manual handling"], ["environment", "Waste and environment"]];
const field = (label, inner) => `<div class="field"><label>${label}</label>${inner}</div>`;

export function initLegalForm(root) {
  root.innerHTML = `<div class="field" data-step><label>Country *</label><select data-lr="lr_country">${COUNTRIES.map(([v, t]) => `<option value="${v}">${t}</option>`).join("")}</select><div class="field hidden" data-lr-own><label>Write the country *</label><input data-lr="lr_country_name" maxlength="120" placeholder="e.g. Qatar"></div></div>`
    + field("Company or project", `<input data-lr="lr_company">`)
    + field("Who keeps this register?", `<input data-lr="lr_owner" placeholder="HSE Manager">`)
    + field("What work do you do? *", `<div>${ACTIVITIES.map(([v, t]) => `<label style="display:inline-flex;gap:6px;margin:4px 12px 4px 0"><input type="checkbox" data-lr-act="${v}" style="width:auto"> ${t}</label>`).join("")}</div>`)
    + field("Client or contract requirements", `<textarea data-lr="lr_client" rows="3" placeholder="Client HSE rules, permits, licences"></textarea>`);
  root.querySelector('[data-lr="lr_country"]').onchange = () => ownCountry(root);
}
function ownCountry(root) {
  root.querySelector("[data-lr-own]").classList.toggle("hidden", root.querySelector('[data-lr="lr_country"]').value !== "other");
}
export function collectLegal(root) {
  const d = {};
  root.querySelectorAll("[data-lr]").forEach(e => { if (e.value.trim()) d[e.dataset.lr] = e.value.trim(); });
  d.lr_activities = [...root.querySelectorAll("[data-lr-act]:checked")].map(e => e.dataset.lrAct).join("; ");
  return d;
}
export function restoreLegal(root, i) {
  root.querySelectorAll("[data-lr]").forEach(e => { e.value = i[e.dataset.lr] || (e.tagName === "SELECT" ? e.options[0].value : ""); });
  ownCountry(root);
  const on = String(i.lr_activities || "").split(/\s*;\s*/);
  root.querySelectorAll("[data-lr-act]").forEach(e => { e.checked = on.includes(e.dataset.lrAct); });
}

const name = k => k.replace(/_/g, " ").replace(/^\w/, c => c.toUpperCase());
function blocks(o, note) {
  const out = [];
  for (const [k, v] of Object.entries(o)) {
    if (k === "title") continue;
    if (k !== "register_number" && k !== "scope") out.push({ h: name(k) });
    if (Array.isArray(v) && v[0] && typeof v[0] === "object") { const keys = Object.keys(v[0]); out.push({ head: keys.map(name), rows: v.map(r => keys.map(x => String(r[x] ?? ""))) }); }
    else if (Array.isArray(v)) out.push({ bullets: v.map(String) });
    else out.push({ text: (k === "register_number" ? "Register number: " : "") + String(v ?? "") });
  }
  if (!note) out.push({ h: "Sign-off" }, { head: ["Role", "Name", "Signature", "Date"], rows: [["Prepared by", "", "", ""], ["Approved by", "", "", ""]] });
  return out;
}
const NOTE = "Confirm each requirement with the official text.";

export function buildLegalDocx(lib, o, accent = "1F4E79", note = "") {
  const { Document, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, PageOrientation } = lib;
  const p = (t, x = {}) => new Paragraph({ spacing: { before: x.before ?? 30, after: 30 }, keepNext: !!x.keepNext, children: [new TextRun({ text: t, bold: x.bold, size: x.size || 18, color: x.color, font: "Arial" })] });
  const body = [p(o.title || "Register of Legal and Other Requirements", { bold: true, size: 28, color: accent })];
  for (const b of blocks(o, note)) {
    if (b.h) body.push(p(b.h, { bold: true, size: 22, color: accent, before: 160, keepNext: true }));
    else if (b.text !== undefined) body.push(p(b.text));
    else if (b.bullets) body.push(...b.bullets.map(t => p("• " + t)));
    else body.push(new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: [b.head, ...b.rows].map((r, i) => new TableRow({ tableHeader: !i, cantSplit: true, children: r.map(c => new TableCell({ shading: i ? undefined : { fill: "D9E2F3" }, margins: { left: 60, right: 60 }, children: [p(c, { bold: !i, size: 14 })] })) })) }));
  }
  body.push(p(note || NOTE, { size: 14, color: "666666", before: 200 }));
  return new Document({ sections: [{ properties: { page: { size: { orientation: PageOrientation.LANDSCAPE }, margin: { top: 700, bottom: 700, left: 600, right: 600 } } }, children: body }] });
}
export function buildLegalPdf(jsPDF, autoTable, o, accent = "1F4E79", note = "") {
  const pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "landscape" }), M = 10, W = 277, rgb = [0, 2, 4].map(i => parseInt(accent.slice(i, i + 2), 16));
  let y = 14;
  const write = (t, size, bold, color = 30) => { pdf.setFont("helvetica", bold ? "bold" : "normal"); pdf.setFontSize(size); Array.isArray(color) ? pdf.setTextColor(...color) : pdf.setTextColor(color); for (const line of pdf.splitTextToSize(t, W)) { if (y > 196) { pdf.addPage(); y = 14; } pdf.text(line, M, y); y += size * 0.45; } y += 1; };
  write(o.title || "Register of Legal and Other Requirements", 13, true, rgb);
  for (const b of blocks(o, note)) {
    if (b.h) { y += 3; if (y > 175) { pdf.addPage(); y = 14; } write(b.h, 11, true, rgb); }
    else if (b.text !== undefined) write(b.text, 9);
    else if (b.bullets) b.bullets.forEach(t => write("• " + t, 9));
    else { autoTable(pdf, { startY: y, head: [b.head], body: b.rows, margin: { left: M, right: M }, rowPageBreak: "avoid", styles: { font: "helvetica", fontSize: 7, cellPadding: 1.2 }, headStyles: { fillColor: rgb } }); y = pdf.lastAutoTable.finalY + 4; }
  }
  y += 2; write(note || NOTE, 7, false, 110);
  return pdf;
}
