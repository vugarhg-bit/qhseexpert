// HSE Plan and Emergency Response Plan: form, editor, Word and PDF. The document is a list of sections with text lines and one table.
import { PL_ROLE, PL_PEOPLE, PL_SHIFT, PL_HAVE } from "./plans-core.js?v=1";
import { PL_SITES, PL_FEATURES, PL_SCENARIOS } from "./plans-lists.js?v=1";
import { initWorkSearch } from "./form-tools.js?v=6";
const S = v => String(v ?? ""), esc = s => S(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"), split = v => S(v).split(/\s*;\s*/).filter(Boolean);
const chip = (g, v, t) => `<label class="chip"><input type="checkbox" data-pl="${g}" value="${v}"><span>${esc(t)}</span></label>`, opts = (first, l) => `<option value="">${first}</option>` + l.map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join("");
const field = (id, label, inner, cls = "") => `<div class="field ${cls}"><label for="${id}">${label}</label>${inner}</div>`, input = (id, label, ph = "", type = "text") => field(id, label, `<input id="${id}" type="${type}" maxlength="300" placeholder="${esc(ph)}">`);
const TEXTS = { "pl-project": "project", "pl-site-name": "location", "pl-client": "plan_client", "pl-no": "document_no", "pl-start": "start_date", "pl-end": "plan_end", "pl-coordinator": "plan_coordinator", "pl-phone": "plan_phone", "pl-muster": "plan_muster", "pl-hospital": "plan_hospital", "pl-access": "plan_access", "pl-site": "plan_site", "pl-people": "plan_people", "pl-role": "plan_role", "pl-shifts": "plan_shifts" };
// works(): [{ id, name, group, task, permits }]
export function initPlanForm(root, { works }) {
  // Each data-step is one screen of the step-by-step form (wizard.js): two or three short questions together.
  const chips = (label, l, x = "") => `<div class="field"${x}><label>${label}</label><div class="chips">${l}</div></div>`;
  root.innerHTML = `<div class="quick">
<div data-step class="two">${input("pl-project", "Project or site name *", "e.g. New warehouse, Sumgait")}${input("pl-site-name", "Address or area", "e.g. Industrial zone, plot 12")}${input("pl-client", "Client", "Who orders the work")}</div>
<div data-step class="two">${field("pl-site", "Kind of site *", `<select id="pl-site">${opts("Choose the kind of site", Object.entries(PL_SITES).map(([k, v]) => [k, v.name]))}</select>`)}${field("pl-people", "People on site at the peak", `<select id="pl-people">${opts("Not specified", PL_PEOPLE.map(x => [x, x]))}</select>`)}${field("pl-shifts", "Working time", `<select id="pl-shifts">${opts("Not specified", Object.entries(PL_SHIFT))}</select>`)}${field("pl-role", "Our role", `<select id="pl-role">${opts("Not specified", Object.entries(PL_ROLE))}</select>`, "pl-hse")}</div>
<div data-step class="pl-hse"><div class="field" id="pl-works"><label for="pl-find">Works on this site (up to 15)</label><input type="search" id="pl-find" autocomplete="off" placeholder="Type a word: crane, roof, painting…"><div id="pl-search"></div><select id="pl-work" aria-label="Or choose from the list" style="margin-top:8px"></select><div id="pl-chosen" class="work-found" style="margin-top:8px"></div></div><div class="field"><label class="chip"><input type="checkbox" id="pl-subs"><span>Subcontractors work on the site</span></label></div></div>
<div data-step>${chips("Conditions of the site (tick all that apply)", Object.entries(PL_FEATURES).map(([k, v]) => chip("feature", k, v.name)).join(""))}</div>
<div data-step class="pl-erp">${chips("Emergencies in the plan (ticked for your kind of site; change them if needed)", Object.entries(PL_SCENARIOS).map(([k, t]) => chip("scenario", k, t)).join(""), ' id="pl-emergencies"')}</div>
<div data-step>${chips("What is already in place? (the rest goes to the action list)", Object.entries(PL_HAVE).map(([k, v]) => chip("have", k, v[0])).join(""))}</div>
<div data-step><p class="muted small">If you do not know something, leave it empty. It stays in the document as a line to fill in.</p><div class="two">${input("pl-coordinator", "Emergency coordinator", "Name and position")}${input("pl-phone", "Phone of the coordinator", "", "tel")}${input("pl-muster", "Muster point", "e.g. Parking at gate 1")}${input("pl-hospital", "Nearest hospital with emergency care")}<div class="field pl-erp"><label for="pl-access">Way for the ambulance</label><input id="pl-access" maxlength="300" placeholder="e.g. Gate 2, always open"></div></div></div>
<div data-step class="two">${input("pl-start", "Start date", "", "date")}${input("pl-end", "Finish date", "", "date")}${input("pl-no", "Your document number", "Empty: a number is given automatically")}</div></div>`;
  const q = s => root.querySelector(s), all = works(), chosen = root._works = [], touched = { on: false };
  const groups = [...new Set(all.map(w => w.group || "Common work"))]; q("#pl-work").innerHTML = `<option value="">Or choose from the list…</option>` + groups.map(g => `<optgroup label="${esc(g)}">` + all.filter(w => (w.group || "Common work") === g).map(w => `<option value="${w.id}">${esc(w.name)}</option>`).join("") + "</optgroup>").join("");
  const draw = () => q("#pl-chosen").replaceChildren(...chosen.map((w, n) => { const b = document.createElement("button"); b.type = "button"; b.className = "secondary"; b.textContent = "✕  " + w.name; b.setAttribute("aria-label", "Remove " + w.name); b.onclick = () => { chosen.splice(n, 1); draw(); }; return b; }));
  const add = w => { if (w && !chosen.some(x => x.id === w.id) && chosen.length < 15) { chosen.push(w); draw(); } };
  root._add = id => add(all.find(w => w.id === id)); root._clear = () => { chosen.length = 0; draw(); };
  initWorkSearch(q("#pl-find"), q("#pl-search"), { works: () => all, choose: add, added: true });
  q("#pl-work").onchange = e => { root._add(e.target.value); e.target.value = ""; };
  const suggest = () => { if (touched.on) return; const on = new Set([...(PL_SITES[q("#pl-site").value]?.scenarios || []), ...[...root.querySelectorAll('[data-pl="feature"]:checked')].flatMap(e => PL_FEATURES[e.value].scenarios)]); root.querySelectorAll('[data-pl="scenario"]').forEach(e => { e.checked = on.has(e.value); }); };
  q("#pl-site").addEventListener("change", suggest); root.querySelectorAll('[data-pl="feature"]').forEach(e => e.addEventListener("change", suggest)); root.querySelectorAll('[data-pl="scenario"]').forEach(e => e.addEventListener("click", () => { touched.on = true; }));
  root._reset = () => { touched.on = false; };
  return type => { root.querySelectorAll(".pl-hse").forEach(e => e.classList.toggle("hidden", type !== "hse_plan")); root.querySelectorAll(".pl-erp").forEach(e => e.classList.toggle("hidden", type !== "emergency_plan")); };
}
export function clearPlan(root) { root.querySelectorAll("input,select").forEach(e => { if (e.type === "checkbox") e.checked = false; else e.value = ""; }); root._clear(); root._reset(); }
export function collectPlan(root, type) {
  const q = s => root.querySelector(s), ticks = g => [...root.querySelectorAll(`[data-pl="${g}"]:checked`)].map(e => e.value).join("; "), d = {}; for (const [id, k] of Object.entries(TEXTS)) d[k] = q("#" + id).value.trim();
  const need = (ok, sel, msg) => { if (!ok) { const e = q(sel); e.focus(); throw Error(msg); } };
  need(d.project.length > 1, "#pl-project", "Write the name of the project or site."); need(d.plan_site, "#pl-site", "Choose the kind of site."); if (d.start_date && d.plan_end) need(d.plan_end >= d.start_date, "#pl-end", "The finish date is before the start date.");
  d.plan_features = ticks("feature"); d.plan_have = ticks("have");
  if (type === "hse_plan") { need(root._works.length, "#pl-find", "Add at least one work that will be done on the site."); d.plan_works = root._works.map(w => w.id + ":" + (w.permits || []).join(",")).join("; "); d.plan_subs = q("#pl-subs").checked ? "yes" : ""; }
  else { d.plan_scenarios = ticks("scenario"); need(d.plan_scenarios, '[data-pl="scenario"]', "Tick at least one emergency."); }
  return d;
}
export function restorePlan(root, i) {
  clearPlan(root); for (const [id, k] of Object.entries(TEXTS)) root.querySelector("#" + id).value = i[k] || "";
  for (const [g, k] of [["feature", "plan_features"], ["have", "plan_have"], ["scenario", "plan_scenarios"]]) { const on = split(i[k]); root.querySelectorAll(`[data-pl="${g}"]`).forEach(e => { e.checked = on.includes(e.value); }); }
  split(i.plan_works).forEach(w => root._add(w.split(":")[0])); root.querySelector("#pl-subs").checked = i.plan_subs === "yes";
}
// ---- editor ----
export function renderPlanEditor(host, o, changed) {
  host.innerHTML = ""; const mk = (t, p = {}) => Object.assign(document.createElement(t), p), secs = o.plan_sections;
  const area = (value, label, set, min = 1) => { const w = mk("div", { className: "fv-field" }), l = mk("label", { textContent: label }), a = mk("textarea", { value }); a.rows = Math.min(14, Math.max(min, value.split("\n").reduce((n, x) => n + Math.ceil((x.length || 1) / 60), 0))); a.setAttribute("aria-label", label); a.oninput = () => { set(a.value); changed(); }; w.append(l, a); return w; };
  const lines = v => v.split("\n").map(x => x.trim()).filter(Boolean), t = mk("div", { className: "panel2" }); t.append(area(S(o.title), "Title", v => { o.title = v.replace(/\n/g, " "); })); host.append(t);
  secs.forEach((s, n) => {
    const d = mk("details", { className: "panel2 fv-sec" }), sum = mk("summary", { textContent: (n + 1) + ". " + s.heading + (s.rows.length ? " (" + s.rows.length + ")" : "") }); d.append(sum); host.append(d);
    d.addEventListener("toggle", () => { if (d.open && !d.dataset.ready) { d.dataset.ready = "1"; fill(); } });
    const box = mk("div"); d.append(box);
    const fill = () => {
      box.replaceChildren(); if (s.items.length || !s.columns.length) box.append(area(s.items.join("\n"), "Text: one point per line", v => { s.items = lines(v); }, 3));
      s.rows.forEach((r, k) => { const card = mk("div", { className: "fv-card" }), head = mk("div", { className: "fv-card-head" }), name = mk("span", { textContent: (k + 1) + ". " + S(r[s.columns[0]]).split("\n")[0].slice(0, 90) }), del = mk("button", { type: "button", className: "fv-del", textContent: "Delete" }), grid = mk("div", { className: "fv-grid" }); del.onclick = () => { s.rows.splice(k, 1); changed(); fill(); }; head.append(name, del); s.columns.forEach(c => grid.append(area(S(r[c]), c, v => { r[c] = v; }))); card.append(head, grid); box.append(card); });
      const row = mk("div", { className: "row" }); if (s.columns.length) { const b = mk("button", { type: "button", className: "fv-btn", textContent: "+ Add row" }); b.onclick = () => { s.rows.push(Object.fromEntries(s.columns.map(c => [c, ""]))); changed(); fill(); }; row.append(b); }
      const x = mk("button", { type: "button", className: "fv-del", textContent: "Delete this section" }); x.onclick = () => { if (confirm("Delete the section “" + s.heading + "”?")) { secs.splice(n, 1); changed(); renderPlanEditor(host, o, changed); } }; row.append(x); box.append(row);
    };
  });
  for (const [k, l] of [["missing_information", "To confirm before issue"], ["references_and_basis", "Standards and references"]]) { const d = mk("details", { className: "panel2 fv-sec" }); d.append(mk("summary", { textContent: l + " (" + (o[k] || []).length + ")" }), area((o[k] || []).join("\n"), "One point per line", v => { o[k] = lines(v); }, 3)); host.append(d); }
}
// ---- one model for Word and PDF ----
const NOTE = "Fill in the names and phone numbers before use. The plan is valid after it is approved and signed.";
export function planModel(o, intake) {
  const i = intake || {}, cards = i.document_template_id === "EP-02";
  return { title: S(o.title), cards, info: [["Document no.", S(i.document_no)], ["Revision", S(i.document_rev ?? 0)], ["Status", "For approval"], ["Date", new Date().toISOString().slice(0, 10)]], note: NOTE,
    sections: (o.plan_sections || []).map((s, n) => ({ title: (cards ? "" : n + 1 + ". ") + s.heading, items: (s.items || []).filter(x => S(x).trim()), columns: s.columns || [], rows: (s.rows || []).map(r => s.columns.map(c => S(r[c]))), page: !!s.new_page })),
    lists: [["To confirm before issue", (o.missing_information || []).filter(x => S(x).trim())], ["Standards and references", cards ? [] : (o.references_and_basis || []).filter(x => S(x).trim())]].filter(x => x[1].length), sign: ["Prepared by", "Checked by (competent person)", "Approved by"] };
}
// Width by the length of the text, but no column too narrow for its longest word.
export function planWidths(cols, rows, total) {
  if (cols.length === 2 && /^(Item|Who)$/.test(cols[0])) { const a = Math.round(total * 0.27); return [a, total - a]; }
  const len = cols.map((c, k) => { const t = [c, ...rows.map(r => r[k])], avg = t.reduce((a, x) => a + Math.min(400, S(x).length), 0) / t.length, word = Math.max(...t.flatMap(x => S(x).split(/[\s/]+/)).map(w => Math.min(22, w.length))); return { w: Math.sqrt(avg + 12), min: Math.min(total / cols.length, word * total * 0.0125 + total * 0.02) }; });
  let left = total - len.reduce((a, x) => a + x.min, 0); const sum = len.reduce((a, x) => a + x.w, 0), out = len.map(x => Math.floor(x.min + left * x.w / sum)); out[out.length - 1] += total - out.reduce((a, x) => a + x, 0); return out;
}
// The actions for one emergency stay together on a page.
const isCard = s => s.columns.length === 2 && s.columns[1] === "What to do";
const TONE = { "Never": "FBE3E3", "The person who sees it": "EAF4EC" };
export function buildPlanDocx(lib, o, intake, accent = "1F4E79") {
  const { Document, Paragraph, TextRun, Table, TableRow, TableCell, TableLayoutType, Footer, PageNumber, HeadingLevel } = lib, m = planModel(o, intake), W = 10700, big = m.cards ? 24 : 18;
  const b = { style: "single", size: 4, color: "AAB7C4" }, borders = { top: b, bottom: b, left: b, right: b, insideHorizontal: b, insideVertical: b };
  const para = (t, x = {}) => new Paragraph({ heading: x.h, spacing: { before: x.before || 0, after: x.after ?? 30 }, keepNext: x.keep, pageBreakBefore: x.page, indent: x.dot ? { left: 240, hanging: 240 } : undefined, children: [new TextRun({ text: (x.dot || "") + t, bold: x.bold, color: x.color, size: x.size || big })] });
  const cell = (v, w, x = {}) => { const l = S(v).split("\n"); return new TableCell({ width: { size: w, type: "dxa" }, shading: x.fill ? { fill: x.fill, type: "clear", color: "auto" } : undefined, margins: { top: 60, bottom: 60, left: 90, right: 90 }, children: l.map(t => para(t, { ...x, dot: l.length > 1 && !/^\d+\. /.test(t) ? "• " : "" })) }); };
  const row = (c, x = {}) => new TableRow({ cantSplit: true, ...x, children: c }), table = (ws, rows) => new Table({ layout: TableLayoutType.FIXED, width: { size: W, type: "dxa" }, columnWidths: ws, borders, rows }), head = (h, ws) => row(h.map((t, k) => cell(t, ws[k], { bold: true, fill: accent, color: "FFFFFF", keep: true })), { tableHeader: true }), H = (t, page) => para(t, { h: HeadingLevel.HEADING_2, bold: true, size: m.cards ? 34 : 24, color: accent, before: 220, after: 80, keep: true, page });
  const iw = [1700, 3650, 1700, 3650], out = [para(m.title, { h: HeadingLevel.TITLE, bold: true, size: 34, color: accent, after: 100 }), table(iw, [0, 2].map(k => row([...m.info[k], ...m.info[k + 1]].map((t, n) => cell(t, iw[n], n % 2 ? { size: 18 } : { bold: true, fill: "E8EEF5", size: 18 }))))), para(m.note, { color: "96232B", bold: true, before: 80, size: 18 })];
  for (const s of m.sections) { out.push(H(s.title, s.page), ...s.items.map(x => para(x, { dot: s.items.length > 1 ? "• " : "", keep: !!s.rows.length }))); if (s.rows.length) { const ws = planWidths(s.columns, s.rows, W); out.push(table(ws, [head(s.columns, ws), ...s.rows.map((r, n) => row(r.map((t, k) => cell(t, ws[k], { bold: !k, fill: TONE[r[0]], keep: isCard(s) && n < s.rows.length - 1 }))))])); } }
  for (const [t, l] of m.lists) out.push(H(t, m.cards), ...l.map(x => para(x, { dot: t.startsWith("To") ? "☐ " : "• ", size: 18 })));
  const sw = [3000, 2700, 2200, 1600, 1200]; out.push(H("Sign-off"), table(sw, [head(["", "Name", "Position", "Signature", "Date"], sw), ...m.sign.map((x, n) => row([cell(x, sw[0], { bold: true, size: 18, keep: n < 2 }), ...sw.slice(1).map(w => cell("", w, { keep: n < 2 }))], { height: { value: 520, rule: "atLeast" } }))]));
  return new Document({ creator: "QHSE Expert", title: m.title, styles: { default: { document: { run: { font: "Arial", size: 18 } } } }, sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 600, right: 600, bottom: 650, left: 600, footer: 300 } } }, footers: { default: new Footer({ children: [new Paragraph({ children: [new TextRun({ text: m.title.slice(0, 90) + "   Page ", size: 14, color: "667788" }), new TextRun({ children: [PageNumber.CURRENT, " / ", PageNumber.TOTAL_PAGES], size: 14, color: "667788" })] })] }) }, children: out }] });
}
export function buildPlanPdf(jsPDF, autoTable, o, intake, accent = "1F4E79") {
  const m = planModel(o, intake), pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait" }), M = 11, W = 188, B = 297 - 15, rgb = [0, 2, 4].map(i => parseInt(accent.slice(i, i + 2), 16)), size = m.cards ? 12 : 9, hex = h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
  const fix = t => S(t).replace(/≥/g, ">=").replace(/≤/g, "<=").replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, "-"), cell = v => { const l = fix(v).split("\n"); return l.length > 1 ? l.map(t => /^\d+\. /.test(t) ? t : "\u2022 " + t).join("\n") : l[0]; }; let y = 16;
  const lines = (l, x = {}) => { pdf.setFont("helvetica", x.bold ? "bold" : "normal"); pdf.setFontSize(x.size || size); pdf.setTextColor(...(x.color || [30, 40, 48])); const h = (x.size || size) * 0.44; for (const t of l) { const p = pdf.splitTextToSize(fix(t), W); if (y + p.length * h > B) { pdf.addPage(); y = 16; } pdf.text(p, M, y); y += p.length * h + 1; } };
  const add = x => { autoTable(pdf, { theme: "grid", margin: { left: M, right: M, top: 12, bottom: 15 }, startY: y, rowPageBreak: "avoid", styles: { font: "helvetica", fontSize: size, cellPadding: 1.6, overflow: "linebreak", valign: "top", textColor: [30, 40, 48], lineColor: [170, 183, 196], lineWidth: 0.1 }, headStyles: { fillColor: rgb, textColor: [255, 255, 255], fontStyle: "bold" }, ...x }); y = pdf.lastAutoTable.finalY + 7; };
  const H = (t, page, need = 34) => { if (page || y + need > B) { pdf.addPage(); y = 16; } lines([t], { bold: true, size: m.cards ? 17 : 12, color: rgb }); y += 0.5; };
  lines([m.title], { bold: true, size: 16, color: rgb }); y += 1; add({ body: [[...m.info[0], ...m.info[1]], [...m.info[2], ...m.info[3]]].map(r => r.map(fix)), columnStyles: { 0: { cellWidth: 30, fontStyle: "bold", fillColor: [232, 238, 245] }, 1: { cellWidth: 64 }, 2: { cellWidth: 30, fontStyle: "bold", fillColor: [232, 238, 245] }, 3: { cellWidth: 64 } }, bodyStyles: { fontSize: 9 } }); lines([m.note], { bold: true, size: 9, color: [150, 35, 43] }); y += 4;
  const height = s => 26 + s.items.length * 6 + s.rows.reduce((a, r) => a + 3.4 + size * 0.41 * Math.max(...r[1].split("\n").map(x => Math.ceil(x.length / 95)).reduce((x, n) => [x[0] + n], [0])), 0);
  for (const s of m.sections) { H(s.title, s.page, isCard(s) ? Math.min(height(s), 230) : 34); if (s.items.length) { lines(s.items.map(x => (s.items.length > 1 ? "\u2022 " : "") + x)); y += 1; } if (s.rows.length) { const ws = planWidths(s.columns, s.rows, W); add({ head: [s.columns.map(fix)], body: s.rows.map(r => r.map(cell)), columnStyles: Object.fromEntries(ws.map((w, k) => [k, { cellWidth: w, ...(k ? {} : { fontStyle: "bold" }) }])), didParseCell: d => { const f = d.section === "body" && TONE[s.rows[d.row.index][0]]; if (f) d.cell.styles.fillColor = hex(f); } }); } else y += 4; }
  for (const [t, l] of m.lists) { H(t, m.cards); lines(l.map(x => "\u2022 " + x), { size: 9 }); y += 4; }
  H("Sign-off", false, 48); add({ head: [["", "Name", "Position", "Signature", "Date"]], body: m.sign.map(x => [x, "", "", "", ""]), bodyStyles: { minCellHeight: 10 }, columnStyles: { 0: { cellWidth: 52, fontStyle: "bold" } } });
  const n = pdf.getNumberOfPages(); for (let p = 1; p <= n; p++) { pdf.setPage(p); pdf.setFont("helvetica", "normal"); pdf.setFontSize(7); pdf.setTextColor(100, 110, 120); pdf.text(fix(m.title.slice(0, 90)) + "   Page " + p + " / " + n, M, 291); }
  return pdf;
}
// Excel: one list of all actions with the section they come from, for the shared dashboard; other tables stay as sheets.
export function planTables(o) {
  const out = { title: o.title }; for (const s of o.plan_sections || []) if (s.rows.length) { const k = s.heading.startsWith("Actions before") ? "Actions before the start" : s.heading; out[k] = s.rows.map(r => Object.fromEntries(s.columns.map(c => [c, r[c]]))); }
  out["To confirm"] = o.missing_information || []; return out;
}
