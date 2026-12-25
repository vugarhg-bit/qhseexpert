// Toolbox Talk: form, on-screen talk card and Word / PDF export (A4, 1 to 2 pages and the attendance list).
import { TB_FOCUS, TB_REASON, TB_TODAY, TB_LANG, TB_WORDS } from "./toolbox-core.js?v=2";
import { TB_TOPICS } from "./toolbox-topics.js?v=6";
const S = v => v === null || v === undefined ? "" : Array.isArray(v) ? v.map(S).join("\n") : typeof v === "object" ? Object.values(v).map(S).join(" ") : String(v), arr = v => Array.isArray(v) ? v.filter(x => S(x).trim()) : S(v).trim() ? [S(v)] : [];
const esc = t => S(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const words = o => TB_WORDS[o?.talk_language] || TB_WORDS.en;
export function initToolboxForm(root, works) {
  const q = s => root.querySelector(s), chips = (box, g, map) => q(box).innerHTML = Object.entries(map).map(([k, v]) => `<label class="chip"><input type="checkbox" data-tb="${g}" value="${k}"><span>${esc(v[0])}</span></label>`).join("");
  // The search shortens the lists; a single hit is chosen at once and a chosen entry never disappears.
  const lists = { work: ["Choose the type of work", works], topic: ["Choose the topic", Object.entries(TB_TOPICS)] };
  const fill = () => { const t = q("#tb-find").value.toLowerCase().split(/\s+/).filter(Boolean); for (const [k, [first, groups]] of Object.entries(lists)) { const e = q("#tb-" + k), keep = e.value; let n = 0, one = ""; e.innerHTML = `<option value="">${first}</option>` + groups.map(([g, l]) => { const hit = l.filter(([id, x]) => { const s = (x + " " + g + " " + id.replace(/_/g, " ")).toLowerCase(), ok = t.every(w => s.includes(w)); if (ok) { n++; one = id; } return ok || id === keep; }); return hit.length ? `<optgroup label="${esc(g)}">` + hit.map(([id, x]) => `<option value="${id}">${esc(x)}</option>`).join("") + "</optgroup>" : ""; }).join(""); e.value = t.length && n === 1 ? one : keep; if (q("#tb-kind").value === k) q("#tb-found").textContent = t.length ? n + (n === 1 ? " entry found and chosen" : " entries found; open the list below") : ""; } };
  q("#tb-reason").innerHTML = Object.entries(TB_REASON).map(([k, v]) => `<option value="${k}">${v}</option>`).join("");
  q("#tb-language").innerHTML = Object.entries(TB_LANG).map(([k, v]) => `<option value="${k}">${v}${k === "en" ? "" : " (Gold)"}</option>`).join("");
  chips("#tb-focus", "focus", TB_FOCUS); chips("#tb-today", "today", TB_TODAY);
  const sync = () => { const k = q("#tb-kind").value; fill(); q("#tb-find-field").classList.toggle("hidden", k === "own"); q("#tb-minutes-field").classList.toggle("hidden", k === "topic"); for (const x of ["work", "topic", "own"]) q("#tb-" + x + "-field").classList.toggle("hidden", x !== k); q("#tb-focus-field").classList.toggle("hidden", k === "topic"); q("#tb-event-field").classList.toggle("hidden", q("#tb-reason").value !== "incident"); };
  q("#tb-kind").onchange = sync; q("#tb-reason").onchange = sync; q("#tb-find").oninput = fill; sync();
}
export function collectToolbox(root) {
  const v = s => root.querySelector(s).value.trim(), l = g => [...root.querySelectorAll(`[data-tb="${g}"]:checked`)].map(e => e.value).join("; "), kind = v("#tb-kind"), pick = root.querySelector("#tb-" + kind), name = kind === "own" ? v("#tb-own") : pick.value ? pick.selectedOptions[0].textContent : "";
  if (!name) throw Error(kind === "work" ? "Choose the type of work." : kind === "topic" ? "Choose the topic." : "Write the topic of the talk.");
  const reason = v("#tb-reason"), event = v("#tb-event"); if (reason === "incident" && event.length < 20) throw Error("Write in one or two sentences what happened, without names.");
  return { task: name, library_id: kind === "work" ? v("#tb-work") : "", tb_topic: kind === "topic" ? v("#tb-topic") : "", tb_own_topic: kind === "own" ? name : "", tb_reason: reason, tb_event: reason === "incident" ? event : "", tb_minutes: kind === "topic" ? "10" : v("#tb-minutes"), tb_crew: v("#tb-crew"), tb_language: v("#tb-language"), tb_focus: kind === "topic" ? "" : l("focus"), tb_today: l("today"), tb_notes: v("#tb-notes"), project: v("#tb-project"), location: v("#tb-site") };
}
// The talk as plain sections; the screen, Word and PDF all use this one list.
export function talkParts(o, intake) {
  const w = words(o), i = intake || {}, en = !o.talk_language || o.talk_language === "en";
  return { w, title: S(o.title), info: [[w.work, S(o.topic)], [w.time, o.talk_minutes + " " + w.min], [w.site, S(i.location)], [w.date, ""], [w.project, S(i.project)], [w.by, ""], ...(en ? [[w.reason, S(o.talk_reason)], ["", ""]] : [])],
    opening: S(o.opening), hazards: (o.key_hazards || []).map((h, n) => [String(n + 1), S(h.hazard), S(h.what_can_happen), arr(h.what_we_do)]),
    before: [[w.h3, arr(o.what_happened)], [w.h4, arr(o.today_points)]].filter(x => x[1].length), lists: [[w.h5, arr(o.before_start), true], [w.h6, arr(o.ppe_schedule)], [w.h7, arr(o.stop_work_triggers), false, "FBE3E3"], [w.h9, arr(o.emergency)]].filter(x => x[1].length),
    questions: (o.crew_questions || []).map((q, n) => [String(n + 1), S(q.question), S(q.answer)]), confirm: arr(o.missing_information), rows: Math.min(60, Math.max(5, Number(o.crew_size) || 10)) };
}
export function renderToolbox(host, o, intake) {
  host.innerHTML = ""; if (!o || !Array.isArray(o.key_hazards)) { host.classList.add("hidden"); return; } host.classList.remove("hidden");
  const p = talkParts(o, intake), w = p.w, ul = l => "<ul style=\"margin:0;padding-left:20px;display:grid;gap:6px\">" + l.map(x => "<li>" + esc(x) + "</li>").join("") + "</ul>", box = (t, b, c) => `<div style="background:${c || "#0b1c2e"};border:1px solid #2b425b;border-radius:12px;padding:14px;margin:0 0 10px"><h3 style="margin:0 0 8px;font-size:16px;color:#eaf1f8">${esc(t)}</h3>${b}</div>`;
  host.innerHTML = box(w.h1, `<p style="margin:0;font-size:17px;line-height:1.5">${esc(p.opening)}</p>`) + p.before.map(([t, l]) => box(t, ul(l))).join("") + box(w.h2, p.hazards.map(h => `<div style="margin:0 0 12px"><b>${h[0]}. ${esc(h[1])}</b><div style="color:#ffb4b4;margin:3px 0">${esc(h[2])}</div>${ul(h[3])}</div>`).join("")) + p.lists.map(([t, l, , red]) => box(t, ul(l), red ? "#3a1f26" : "")).join("") + box(w.h8, p.questions.map(q => `<details style="margin:0 0 6px"><summary style="min-height:44px;display:flex;align-items:center;font-weight:700;cursor:pointer">${q[0]}. ${esc(q[1])}</summary><div style="padding:0 0 8px">${esc(q[2])}</div></details>`).join(""));
}
export function buildToolboxDocx(lib, o, intake, accent = "1F4E79") {
  const { Document, Paragraph, TextRun, Table, TableRow, TableCell, TableLayoutType, Footer, PageNumber } = lib, p = talkParts(o, intake), w = p.w, W = 10700;
  const b = { style: "single", size: 4, color: "AAB7C4" }, borders = { top: b, bottom: b, left: b, right: b, insideHorizontal: b, insideVertical: b };
  const para = (t, x = {}) => new Paragraph({ spacing: { before: x.before || 0, after: x.after ?? 20 }, keepNext: x.keep, indent: x.dot ? { left: 200, hanging: 200 } : undefined, children: [new TextRun({ text: (x.dot || "") + t, bold: x.bold, color: x.color, size: x.size || 18 })] });
  const cell = (v, ws, x = {}) => new TableCell({ width: { size: ws, type: "dxa" }, columnSpan: x.span, shading: x.fill ? { fill: x.fill, type: "clear", color: "auto" } : undefined, margins: { top: 50, bottom: 50, left: 90, right: 90 }, children: (Array.isArray(v) ? v : [v]).map(t => para(t, x)) });
  const row = (c, x = {}) => new TableRow({ cantSplit: true, ...x, children: c }), table = (ws, rows) => new Table({ layout: TableLayoutType.FIXED, width: { size: ws.reduce((a, c) => a + c), type: "dxa" }, columnWidths: ws, borders, rows });
  const head = (h, ws) => row(h.map((t, i) => cell(t, ws[i], { bold: true, fill: accent, color: "FFFFFF", keep: true })), { tableHeader: true }), H = t => para(t, { bold: true, size: 22, color: accent, before: 150, after: 60, keep: true });
  const iw = [1700, 3900, 1700, 3400], out = [para(p.title, { bold: true, size: 30, color: accent, after: 90 })], info = []; for (let i = 0; i < p.info.length; i += 2) info.push(row([...p.info[i], ...(p.info[i + 1] || ["", ""])].map((t, k) => cell(t, iw[k], k % 2 ? {} : { bold: true, fill: "E8EEF5" }))));
  out.push(table(iw, info), H(w.h1), table([W], [row([cell(p.opening, W, { fill: "EAF4EC", size: 20 })])]));
  for (const [t, l] of p.before) out.push(H(t), ...l.map(x => para(x, { dot: "• " })));
  const hw = [450, 3300, 2350, 4600]; out.push(H(w.h2), table(hw, [head(["", w.hz, w.harm, w.act], hw), ...p.hazards.map(r => row([cell(r[0], hw[0]), cell(r[1], hw[1], { bold: true }), cell(r[2], hw[2]), cell(r[3].map(x => x), hw[3], { dot: "• " })]))]));
  for (const [t, l, check, fill] of p.lists) out.push(H(t), check ? table([9900, 800], l.map(x => row([cell(x, 9900), cell("☐ " + w.yes, 800)]))) : fill ? table([W], [row([cell(l, W, { fill, dot: "• " })])]) : table([W], [row([cell(l, W, { dot: "• " })])]));
  const qw = [450, 5000, 5250]; if (p.questions.length) out.push(H(w.h8), table(qw, [head(["", w.q, w.a], qw), ...p.questions.map(r => row(r.map((t, i) => cell(t, qw[i], { bold: i === 1 }))))]));
  if (p.confirm.length) out.push(H(w.confirm), ...p.confirm.map(x => para(x, { dot: "☐ " })));
  out.push(H(w.h10), table([W], [row([cell(["", "", ""], W)])]));
  const aw = [450, 4000, 3150, 3100]; out.push(H(w.h11), para(w.sign, { keep: true, after: 60 }), table(aw, [head(["", w.name, w.role, w.s], aw), ...Array.from({ length: p.rows }, (_, i) => row([String(i + 1), "", "", ""].map((t, k) => cell(t, aw[k])), { height: { value: 400, rule: "atLeast" } }))]));
  return new Document({ creator: "QHSE Expert", title: p.title, styles: { default: { document: { run: { font: "Arial", size: 18 } } } }, sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 600, right: 600, bottom: 650, left: 600, footer: 300 } } }, footers: { default: new Footer({ children: [new Paragraph({ children: [new TextRun({ text: w.note + "   " + w.page + " ", size: 14, color: "667788" }), new TextRun({ children: [PageNumber.CURRENT, " / ", PageNumber.TOTAL_PAGES], size: 14, color: "667788" })] })] }) }, children: out }] });
}
export function buildToolboxPdf(jsPDF, autoTable, o, intake, accent = "1F4E79") {
  const p = talkParts(o, intake), w = p.w, pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait" }), M = 11, W = 188, Hh = 297, rgb = [0, 2, 4].map(i => parseInt(accent.slice(i, i + 2), 16)), soft = [232, 238, 245], fix = t => S(t).replace(/≥/g, ">=").replace(/≤/g, "<=").replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, "-");
  let y = 16; pdf.setFont("helvetica", "bold"); pdf.setFontSize(15); pdf.setTextColor(...rgb); const tl = pdf.splitTextToSize(fix(p.title), W); pdf.text(tl, M, y); y += tl.length * 6;
  const add = x => { autoTable(pdf, { theme: "grid", margin: { left: M, right: M, top: 12, bottom: 15 }, startY: y, rowPageBreak: "avoid", styles: { font: "helvetica", fontSize: 9, cellPadding: 1.4, overflow: "linebreak", valign: "top", textColor: [30, 40, 48], lineColor: [170, 183, 196], lineWidth: 0.1 }, headStyles: { fillColor: rgb, textColor: [255, 255, 255], fontStyle: "bold" }, ...x }); y = pdf.lastAutoTable.finalY + 5; };
  const H = (t, need = 28) => { if (y > Hh - 15 - need) { pdf.addPage(); y = 16; } pdf.setFont("helvetica", "bold"); pdf.setFontSize(11); pdf.setTextColor(...rgb); pdf.text(fix(t), M, y); y += 2; }, dots = l => l.map(x => "\u2022 " + fix(x)).join("\n"), key = x => ({ cellWidth: x, fontStyle: "bold", fillColor: soft });
  const info = []; for (let i = 0; i < p.info.length; i += 2) info.push([...p.info[i], ...(p.info[i + 1] || ["", ""])].map(fix)); add({ body: info, columnStyles: { 0: key(32), 1: { cellWidth: 66 }, 2: key(32), 3: { cellWidth: 58 } } });
  H(w.h1); add({ body: [[{ content: fix(p.opening), styles: { fontSize: 10, fillColor: [234, 244, 236] } }]] });
  for (const [t, l] of p.before) { H(t, 16); add({ body: [[dots(l)]] }); }
  H(w.h2, 40); add({ head: [["", w.hz, w.harm, w.act].map(fix)], body: p.hazards.map(r => [r[0], fix(r[1]), fix(r[2]), dots(r[3])]), columnStyles: { 0: { cellWidth: 8 }, 1: { cellWidth: 57, fontStyle: "bold" }, 2: { cellWidth: 40 }, 3: { cellWidth: 83 } } });
  for (const [t, l, check, red] of p.lists) { H(t, check ? 24 : 10 + l.length * 5); if (check) add({ body: l.map(x => [fix(x), ""]), columnStyles: { 0: { cellWidth: 176 }, 1: { cellWidth: 12 } }, didDrawCell: d => { if (d.section === "body" && d.column.index === 1) { pdf.setDrawColor(60, 80, 100); pdf.rect(d.cell.x + 4, d.cell.y + 1.3, 3.6, 3.6); } } }); else add({ body: [[{ content: dots(l), styles: red ? { fillColor: [251, 227, 227] } : {} }]] }); }
  if (p.questions.length) { H(w.h8, 36); add({ head: [["", w.q, w.a].map(fix)], body: p.questions.map(r => r.map(fix)), columnStyles: { 0: { cellWidth: 8 }, 1: { cellWidth: 88, fontStyle: "bold" }, 2: { cellWidth: 92 } } }); }
  if (p.confirm.length) { H(w.confirm, 8 + p.confirm.length * 5); add({ body: [[dots(p.confirm)]] }); }
  H(w.h10, 18); add({ body: [[{ content: "", styles: { minCellHeight: 13 } }]] });
  H(w.h11, p.rows > 10 ? 60 : 16 + p.rows * 7.2); y += 4; pdf.setFont("helvetica", "normal"); pdf.setFontSize(8.5); pdf.setTextColor(60); pdf.text(fix(w.sign), M, y); y += 2; add({ head: [["", w.name, w.role, w.s].map(fix)], body: Array.from({ length: p.rows }, (_, i) => [i + 1, "", "", ""]), bodyStyles: { minCellHeight: 7 }, columnStyles: { 0: { cellWidth: 8 }, 1: { cellWidth: 70 }, 2: { cellWidth: 55 }, 3: { cellWidth: 55 } } });
  const n = pdf.getNumberOfPages(); for (let i = 1; i <= n; i++) { pdf.setPage(i); pdf.setFont("helvetica", "normal"); pdf.setFontSize(6.5); pdf.setTextColor(100); pdf.text(pdf.splitTextToSize(fix(w.note), W - 24), M, Hh - 8); pdf.text(fix(w.page) + " " + i + " / " + n, M + W, Hh - 8, { align: "right" }); }
  return pdf;
}
