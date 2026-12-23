// Shared layout for the Word and PDF exports (risk assessment and method statement).
// Everything the reader needs comes before the register; only the sign-off follows it.
// Column widths follow the amount of text in each column.
const arr = v => Array.isArray(v) ? v : v === undefined || v === null || v === "" ? [] : [v];
const lines = v => arr(v).flatMap(x => String(typeof x === "object" && x ? Object.entries(x).filter(([, z]) => z !== "" && z != null).map(([k, z]) => k.replace(/_/g, " ") + ": " + (Array.isArray(z) ? z.join(", ") : z)).join("; ") : x).split(/\n+/)).map(x => x.trim()).filter(Boolean);
const TBC = "To be confirmed before issue";
export const shortRisk = v => String(v ?? "").split(/\s+[—–-]\s+(?:proposed|to be)/i)[0].trim();

export function detailPairs(type, obj, intake) {
  const i = intake || {}, first = type === "risk_assessment" ? "Activity" : "Work";
  return [
    [first, i.task || obj.title || TBC], ["Project / client", i.project || TBC],
    ["Location", i.location || TBC], ["Crew", i.people || TBC],
    ["Document no. / revision", ""], ["Date / review date", ""],
    ["Permits", i.permits || TBC], ["Status", "DRAFT for review by a competent person. Not approved."]
  ];
}
export function basisRows(type, obj) {
  const ra = type === "risk_assessment";
  const map = ra ? [
    ["Scope", obj.scope], ["Summary", obj.activity_summary], ["Work steps", arr(obj.work_steps).map((s, i) => (i + 1) + ". " + (s && typeof s === "object" ? s.step : s))],
    ["Risk matrix", obj.risk_matrix], ["PPE", obj.ppe_schedule], ["Competence", obj.competence_and_training], ["Emergency", obj.emergency_arrangements], ["Stop work if", obj.stop_work_triggers],
    ["Hold points and monitoring", obj.monitoring_and_review], ["Life-saving rules", obj.life_saving_rules_screen], ["Process safety", obj.process_safety_considerations], ["Simultaneous operations", obj.simops_interfaces], ["Environment", obj.environmental_controls]
  ] : [
    ["Purpose and scope", obj.purpose_scope], ["How the work is done", obj.activity_summary], ["Crew and responsibilities", obj.responsibilities], ["Work area and site set-up", obj.site_setup],
    ["Before the work starts", obj.prerequisites], ["Permits and isolations", obj.permits_isolations], ["Standards and references", obj.references_and_basis],
    ["Risk assessment", obj.risk_assessment_reference], ["PPE", obj.ppe_schedule], ["Emergency", obj.emergency],
    // Documents saved before the method statement was separated from the risk assessment.
    ...(obj.equipment_schedule ? [] : [["Equipment and materials", obj.resources], ["Critical controls", obj.hazards_controls], ["Hold points", obj.hold_points], ["Stop work if", obj.stop_work_triggers], ["Environment", obj.environmental_controls]]), ["Competence", obj.competence_and_training],
    ["Changes to the method", obj.change_control], ["Completion and handover", obj.handover], ["Attachments", obj.attachments]
  ];
  map.push(["To confirm before issue", [...arr(obj.missing_information), ...arr(obj.review_checks)]], ["Assumptions", obj.assumptions], ...(ra ? [["Based on", obj.references_and_basis]] : []));
  // Lists of short items run on one line, so the block stays compact.
  const compact = v => v.length > 3 && v.every(x => x.length <= 80 && !/[;:]/.test(x)) ? [v.join("; ")] : v;
  return map.map(([k, v]) => [k, k === "Standards and references" ? [lines(v).join("; ")].filter(Boolean) : compact(lines(v))]).filter(([, v]) => v.length);
}
export function register(type, obj) {
  if (type === "risk_assessment") {
    const order = [], seen = {};
    const rows = arr(obj.hazard_scenarios).map(s => {
      const st = String(s.work_step || ""); if (!order.includes(st)) order.push(st);
      const n = order.indexOf(st) + 1; seen[n] = (seen[n] || 0) + 1;
      return [[n + "." + seen[n]], [st], lines([[s.hazard_category, s.hazard_source].filter(Boolean).join(": "), s.exposure_mechanism]), lines(s.persons_exposed), lines(s.potential_consequences), lines(s.existing_controls), [shortRisk(s.initial_risk)], lines(s.additional_controls), lines(s.control_owner), lines(s.action_due), lines(s.verification), [shortRisk(s.residual_risk)]];
    });
    return { title: "Hazard and control register", headers: ["No.", "Work step", "Hazard", "Who may be harmed", "Consequences", "Existing controls", "Initial risk", "Further controls", "Owner", "Due / hold point", "Verification", "Residual risk"], bullets: [4, 5, 7], riskCols: [6, 11], rows };
  }
  const legacy = !obj.equipment_schedule;
  const rows = arr(obj.work_sequence).map((s, i) => { const o = s && typeof s === "object" ? s : { step: s }, records = String(o.verification || "").split(/;\s+/).map(x => x.trim()).filter(Boolean);
    return legacy ? [[String(i + 1)], lines(o.step), lines(o.method), lines(o.responsible_role), lines(o.resources), lines(o.prerequisites), lines(o.permits_isolations), lines(o.hazards_controls), lines(o.hold_points), records]
      : [[String(i + 1)], lines(o.step), lines(o.method), lines(o.responsible_role), lines(o.resources), lines(o.acceptance), lines(o.hold_points), records]; });
  return { title: "Work method by stage", headers: legacy ? ["No.", "Work step", "Method: what to do, in order", "Responsible", "Equipment and PPE", "Before this step", "Permits / isolations", "Hazards and controls", "Hold points", "Checks and records"] : ["No.", "Stage", "How the work is done", "Responsible", "Equipment and materials", "Stage is complete when", "Control point", "Record"], bullets: legacy ? [4, 5, 6, 7, 8, 9] : [4, 7], riskCols: [], rows };
}
// Tables that come before the work method: values to enter, equipment and materials.
export function methodTables(obj) {
  const out = [], data = lines(obj.job_data), eq = arr(obj.equipment_schedule).filter(x => x && typeof x === "object"), mt = arr(obj.materials).filter(x => x && typeof x === "object");
  if (data.length) { const split = t => { const k = t.indexOf(": "); return k > 0 && k < 60 ? [t.slice(0, k), t.slice(k + 2)] : [t, ""]; }, rows = []; for (let i = 0; i < data.length; i += 2) rows.push([...split(data[i]), ...(data[i + 1] ? split(data[i + 1]) : ["", ""])].map(x => [x])); out.push({ title: "Job data to enter before issue", headers: ["Item", "Value", "Item", "Value"], rows, widths: [0.24, 0.26, 0.24, 0.26], keys: [0, 2] }); }
  if (eq.length) out.push({ title: "Plant, equipment and tools", headers: ["No.", "Item", "What it is used for", "Requirement and standard", "Check before use", "Stages"], rows: eq.map((e, i) => [[String(i + 1)], lines(e.item), lines(e.used_for), lines(e.requirement), lines(e.pre_use_check), lines(e.used_in_steps)]), keys: [1] });
  if (mt.length) out.push({ title: "Materials", headers: ["No.", "Material", "Requirement"], rows: mt.map((e, i) => [[String(i + 1)], lines(e.item), lines(e.requirement)]), widths: [0.03, 0.37, 0.6], keys: [1] });
  const tq = arr(obj.technical_requirements).filter(x => x && typeof x === "object");
  if (tq.length) out.push({ title: "Technical requirements and tolerances", headers: ["No.", "Parameter", "Requirement (the approved project specification takes priority)", "Source"], rows: tq.map((e, i) => [[String(i + 1)], lines(e.parameter), lines(e.requirement), lines(e.source)]), widths: [0.03, 0.22, 0.5, 0.25], keys: [1] });
  return out;
}
// Widths in the units of `total`. More text gives a wider column; no column is narrower than its longest word.
export function columnWidths(headers, rows, total, charUnit) {
  const w = headers.map((h, i) => {
    const len = rows.map(r => lines(r[i]).join(" ").length).sort((a, b) => a - b), p = len[Math.floor(len.length * 0.8)] || 0;
    const words = [h, ...rows.map(r => lines(r[i]).join(" "))].join(" ").split(/[\s/]+/), longest = Math.min(16, Math.max(...words.map(x => x.length)));
    return { weight: Math.max(1.6, Math.sqrt(Math.max(p, 1))), min: (longest + 2.2) * charUnit };
  });
  const out = w.map(x => x.min); let rest = Math.max(0, total - out.reduce((a, b) => a + b, 0));
  // Fill the columns that are furthest below their share.
  const sum = w.reduce((a, x) => a + x.weight, 0), want = w.map((x, i) => Math.max(0, total * x.weight / sum - out[i])), need = want.reduce((a, b) => a + b, 0) || 1;
  for (let i = 0; i < out.length; i++) out[i] += rest * want[i] / need;
  const k = total / out.reduce((a, b) => a + b, 0);
  return out.map(x => Math.floor(x * k));
}
export const riskFill = v => /Intolerable/.test(v) ? "F4B6B6" : /\(High\)/.test(v) ? "F9D3A8" : /\(Medium\)/.test(v) ? "FBEFA8" : /\(Low\)/.test(v) ? "CDEBC8" : undefined;
export const signRows = [["Prepared by", "", "", "", ""], ["Reviewed by (competent person)", "", "", "", ""], ["Approved by", "", "", "", ""]];
export const DRAFT_NOTE = "AI-generated draft. Verify site conditions, permits, isolations, controls and legal and client requirements. Do not use until reviewed and approved by competent persons.";

const isLabel = t => /:$/.test(t) && t.length < 60;
export function buildDocx(lib, { type, obj, intake, accent = "1F4E79", font = "Arial" }) {
  const { Document, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell, WidthType, TableLayoutType, PageOrientation, Footer, PageNumber, AlignmentType, LevelFormat } = lib;
  const TOTAL = 22400, border = { style: "single", size: 4, color: "AAB7C4" }, borders = { top: border, bottom: border, left: border, right: border, insideHorizontal: border, insideVertical: border };
  const para = (t, o = {}) => new Paragraph({ spacing: { before: 20, after: 20 }, keepNext: !!o.keepNext, ...(o.bullet ? { numbering: { reference: "dot", level: 0 } } : o.hang ? { indent: { left: 300, hanging: 300 } } : {}), children: [new TextRun({ text: String(t), size: o.size || 16, bold: !!o.bold, color: o.color, font })] });
  const body = (ls, bullets, o = {}) => (ls.length ? ls : [""]).map(t => /^[-•]\s+/.test(t) ? para(t.replace(/^[-•]\s+/, ""), { ...o, bullet: true }) : /^\d{1,2}[.)]\s+/.test(t) ? para(t, { ...o, hang: true }) : isLabel(t) ? para(t, { ...o, bold: true }) : para(t, { ...o, bullet: bullets && ls.length > 1 }));
  const cell = (children, width, o = {}) => new TableCell({ children, width: { size: width, type: WidthType.DXA }, margins: { top: 50, bottom: 50, left: 80, right: 80 }, verticalAlign: o.header ? "center" : "top", ...(o.fill ? { shading: { fill: o.fill, type: "clear", color: "auto" } } : {}) });
  const table = (widths, rows) => new Table({ width: { size: widths.reduce((a, b) => a + b, 0), type: WidthType.DXA }, columnWidths: widths, layout: TableLayoutType.FIXED, borders, rows });
  const head = (hs, widths) => new TableRow({ tableHeader: true, cantSplit: true, children: hs.map((h, i) => cell([para(h, { bold: true, color: "FFFFFF", keepNext: true })], widths[i], { fill: accent, header: true })) });
  const h2 = t => new Paragraph({ text: t, heading: HeadingLevel.HEADING_2 });
  const kids = [new Paragraph({ text: obj.title || "QHSE Document", heading: HeadingLevel.TITLE })];
  const dp = detailPairs(type, obj, intake), dw = [3000, 8200, 3000, 8200], dr = [];
  for (let i = 0; i < dp.length; i += 2) dr.push(new TableRow({ cantSplit: true, children: [dp[i], dp[i + 1]].flatMap(([k, v], j) => [cell([para(k, { bold: true })], dw[j * 2], { fill: "E8EEF5" }), cell([para(v, /^DRAFT/.test(v) ? { bold: true, color: "9B2C2C" } : {})], dw[j * 2 + 1])]) }));
  kids.push(table(dw, dr), h2(type === "risk_assessment" ? "1. Activity and basis of the assessment" : "1. Scope, method and organisation"));
  const kw = [3600, TOTAL - 3600];
  kids.push(table(kw, basisRows(type, obj).map(([k, v]) => new TableRow({ children: [cell([para(k, { bold: true })], kw[0], { fill: "E8EEF5" }), cell(body(v, true), kw[1])] }))));
  const reg = register(type, obj), rw = columnWidths(reg.headers, reg.rows, TOTAL, 92);
  let no = 2;
  if (type === "method_statement") for (const t of methodTables(obj)) { const w = t.widths ? t.widths.map(x => Math.round(x * TOTAL)) : columnWidths(t.headers, t.rows, TOTAL, 92); kids.push(h2(no++ + ". " + t.title), table(w, [head(t.headers, w), ...t.rows.map(r => new TableRow({ cantSplit: true, children: r.map((v, i) => cell(body(v, false, t.keys.includes(i) ? { bold: true } : {}), w[i])) }))])); }
  kids.push(h2(no++ + ". " + reg.title), table(rw, [head(reg.headers, rw), ...reg.rows.map(r => new TableRow({ cantSplit: type === "risk_assessment", children: r.map((v, i) => cell(body(v, reg.bullets.includes(i), i < 2 ? { bold: true } : {}), rw[i], { fill: reg.riskCols.includes(i) ? riskFill(v.join(" ")) : undefined })) }))]));
  const sw = [6400, 4400, 4400, 4200, 3000];
  const blank = r => new TableRow({ cantSplit: true, height: { value: 480, rule: "atLeast" }, children: r.map((v, i) => cell([para(v, { bold: i === 0, keepNext: true })], sw[i])) });
  kids.push(h2(no++ + ". Sign-off"), table(sw, [head(["", "Name", "Position", "Signature", "Date"], sw), ...signRows.map(blank)]));
  if (type === "method_statement") kids.push(h2(no++ + ". Crew briefing record"), para("Signed by each crew member after the briefing and before the work starts.", { keepNext: true }), table(sw, [head(["Name", "Role", "Company", "Signature", "Date"], sw), ...Array.from({ length: 6 }, () => blank(["", "", "", "", ""]))]));
  const hd = (size, before, after) => ({ run: { font, size, bold: true, color: accent }, paragraph: { spacing: { before, after }, keepNext: true } });
  return new Document({
    creator: "QHSE Expert AI", title: obj.title || "QHSE Document",
    styles: { default: { document: { run: { font, size: 16 } }, title: hd(34, 0, 140), heading1: hd(26, 240, 100), heading2: hd(22, 260, 100) } },
    numbering: { config: [{ reference: "dot", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 200, hanging: 200 } } } }] }] },
    sections: [{ properties: { page: { size: { width: 16838, height: 23811, orientation: PageOrientation.LANDSCAPE }, margin: { top: 700, right: 700, bottom: 700, left: 700, footer: 350 } } },
      footers: { default: new Footer({ children: [new Paragraph({ children: [new TextRun({ text: DRAFT_NOTE + "   Page ", size: 14, color: "666666", font }), new TextRun({ children: [PageNumber.CURRENT, " of ", PageNumber.TOTAL_PAGES], size: 14, color: "666666", font })] })] }) }, children: kids }]
  });
}
// The built-in PDF fonts only cover Western characters; replace the symbols they lack.
const pdfText = t => String(t).replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, "-").replace(/≥/g, ">=").replace(/≤/g, "<=").replace(/…/g, "...").replace(/[→›]/g, ">").replace(/₂/g, "2");
export function buildPdf(jsPDF, autoTable, { type, obj, intake, accent = "1F4E79" }) {
  const pdf = new jsPDF({ unit: "mm", format: "a3", orientation: "landscape" }), M = 10, W = pdf.internal.pageSize.getWidth() - M * 2, H = pdf.internal.pageSize.getHeight();
  const hex = h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)), rgb = hex(accent), soft = [232, 238, 245];
  let y = 16;
  pdf.setFont("helvetica", "bold"); pdf.setFontSize(16); pdf.setTextColor(...rgb);
  const tl = pdf.splitTextToSize(pdfText(obj.title || "QHSE Document"), W); pdf.text(tl, M, y); y += tl.length * 6.5;
  const join = (ls, b) => ls.map(t => pdfText(/^[-•]\s+/.test(t) ? "\u2022 " + t.replace(/^[-•]\s+/, "") : b && ls.length > 1 && !/^\d{1,2}[.)]\s/.test(t) && !isLabel(t) ? "\u2022 " + t : t)).join("\n");
  const base = { theme: "grid", margin: { left: M, right: M, top: 12, bottom: 14 }, styles: { font: "helvetica", fontSize: 7.5, cellPadding: 1.4, overflow: "linebreak", valign: "top", textColor: [30, 40, 48], lineColor: [170, 183, 196], lineWidth: 0.1 }, headStyles: { fillColor: rgb, textColor: [255, 255, 255], fontStyle: "bold" } };
  const add = o => { autoTable(pdf, { ...base, ...o, startY: y }); y = pdf.lastAutoTable.finalY + 8; };
  const h = t => { if (y > H - 40) { pdf.addPage(); y = 16; } pdf.setFont("helvetica", "bold"); pdf.setFontSize(11); pdf.setTextColor(...rgb); pdf.text(t, M, y); y += 3; };
  const key = w => ({ fontStyle: "bold", fillColor: soft, cellWidth: w });
  const dp = detailPairs(type, obj, intake), dr = []; for (let i = 0; i < dp.length; i += 2) dr.push([...dp[i], ...dp[i + 1]].map(pdfText));
  add({ body: dr, columnStyles: { 0: key(42), 1: { cellWidth: W / 2 - 42 }, 2: key(42), 3: { cellWidth: W / 2 - 42 } } });
  h(type === "risk_assessment" ? "1. Activity and basis of the assessment" : "1. Scope, method and organisation");
  add({ body: basisRows(type, obj).map(([k, v]) => [k, join(v, true)]), columnStyles: { 0: key(48), 1: { cellWidth: W - 48 } } });
  const reg = register(type, obj), w = columnWidths(reg.headers, reg.rows, W * 100, 150).map(x => x / 100);
  let no = 2;
  if (type === "method_statement") for (const t of methodTables(obj)) { const cw = t.widths ? t.widths.map(x => x * W) : columnWidths(t.headers, t.rows, W * 100, 150).map(x => x / 100); h(no++ + ". " + t.title); add({ head: [t.headers], body: t.rows.map(r => r.map(v => join(v, false))), rowPageBreak: "avoid", columnStyles: Object.fromEntries(cw.map((x, i) => [i, { cellWidth: x, ...(t.keys.includes(i) ? { fontStyle: "bold" } : {}) }])) }); }
  h(no++ + ". " + reg.title);
  add({ head: [reg.headers], body: reg.rows.map(r => r.map((v, i) => join(v, reg.bullets.includes(i)))), styles: { ...base.styles, fontSize: 7 }, columnStyles: Object.fromEntries(w.map((x, i) => [i, { cellWidth: x, ...(i < 2 ? { fontStyle: "bold" } : {}) }])), rowPageBreak: type === "risk_assessment" ? "avoid" : "auto", showHead: "everyPage",
    didParseCell: d => { if (d.section === "body" && reg.riskCols.includes(d.column.index)) { const f = riskFill(String(d.cell.raw)); if (f) d.cell.styles.fillColor = hex(f); } } });
  const sign = (head, rows) => { if (y > H - 60) { pdf.addPage(); y = 16; } add({ head: [head], body: rows, styles: { ...base.styles, minCellHeight: 9 } }); };
  h(no++ + ". Sign-off"); sign(["", "Name", "Position", "Signature", "Date"], signRows);
  if (type === "method_statement") { if (y > H - 85) { pdf.addPage(); y = 16; } h(no++ + ". Crew briefing record"); sign(["Name", "Role", "Company", "Signature", "Date"], Array.from({ length: 6 }, () => ["", "", "", "", ""])); }
  const n = pdf.getNumberOfPages(); for (let i = 1; i <= n; i++) { pdf.setPage(i); pdf.setFont("helvetica", "normal"); pdf.setFontSize(6.5); pdf.setTextColor(100); pdf.text(pdfText(DRAFT_NOTE), M, H - 6); pdf.text("Page " + i + " of " + n, M + W, H - 6, { align: "right" }); }
  return pdf;
}
// Rows for a client's own Word table: numbered, with line breaks kept.
// A client table whose columns were left at equal width gets widths that follow the text. Designed widths are never touched.
export function rebalanceEqualColumns(tableXml, headers, rows) {
  const grid = [...tableXml.matchAll(/<w:gridCol\b[^>]*w:w="(\d+)"[^>]*\/>/g)].map(m => +m[1]);
  if (grid.length !== headers.length || grid.length < 5 || /<w:gridSpan\b/.test(tableXml) || Math.max(...grid) - Math.min(...grid) > 30) return tableXml;
  const w = columnWidths(headers, rows, grid.reduce((a, b) => a + b, 0), 95);
  w.forEach((x, i) => { if (x < 560) { const big = w.indexOf(Math.max(...w)); w[big] -= 560 - x; w[i] = 560; } });
  let g = 0;
  return tableXml.replace(/(<w:gridCol\b[^>]*w:w=")\d+/g, (m, a) => a + w[g++]).replace(/<w:tr\b[\s\S]*?<\/w:tr>/g, tr => { let c = 0; return tr.replace(/<w:tcW\b[^>]*\/>/g, () => '<w:tcW w:w="' + w[c++] + '" w:type="dxa"/>'); });
}
export function methodClientRows(obj) {
  return arr(obj.work_sequence).map((s, i) => { if (!s || typeof s !== "object") return { number: String(i + 1), step: String(s ?? "") };
    const hz = lines(s.hazards_controls), cut = t => { const k = t.indexOf("): "); return k > 0 ? [t.slice(0, k + 1), t.slice(k + 3)] : (() => { const j = t.indexOf(": "); return j > 0 ? [t.slice(0, j), t.slice(j + 2)] : [t, ""]; })(); };
    return { ...s, number: String(i + 1), step: lines(s.step), method: lines(s.method), resources: lines(s.resources).map(x => "- " + x), prerequisites: lines(s.prerequisites).map(x => "- " + x), permits_isolations: lines(s.permits_isolations), hazards_controls: hz.map(x => "- " + x), hazards: hz.map((x, n) => (n + 1) + ") " + cut(x)[0]), controls: hz.map((x, n) => cut(x)[1] ? (n + 1) + ") " + cut(x)[1].charAt(0).toUpperCase() + cut(x)[1].slice(1) : "").filter(Boolean), hold_points: lines(s.hold_points), verification: String(s.verification || "").split(/;\s+/) }; });
}
