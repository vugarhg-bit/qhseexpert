// Dashboard for every other document, existing and future: tracking columns, formulas, 3D charts.
// A new document type needs no code here: its largest list becomes the register.
import { doughnut, bars, withCharts } from "./training-xlsx.js?v=3";

const fill = argb => ({ type: "pattern", pattern: "solid", fgColor: { argb } });
const thin = { style: "thin", color: { argb: "FFBFBFBF" } }, BOX = { top: thin, bottom: thin, left: thin, right: thin };
const f = (formula, result) => ({ formula, result });
const STATUS = [["Done", "FF0B8F5A", ["5CFFB1", "0B8F5A"]], ["In progress", "FF9A6A00", ["FFE66D", "C98A00"]], ["Not applicable", "FF5B6B8C", ["9FB4FF", "3A4A8C"]], ["Open", "FF8E1235", ["FF7A9C", "B0123F"]]];
const label = key => String(key).replace(/_/g, " ").replace(/^./, c => c.toUpperCase());
const plain = v => Array.isArray(v) ? v.map(plain).filter(x => x !== "").join("\n") : v && typeof v === "object" ? (v.formula ? String(v.result ?? "") : v.richText ? v.richText.map(t => t.text).join("") : v instanceof Date ? v.toISOString().slice(0, 10) : Object.values(v).map(plain).filter(x => x !== "").join("; ")) : String(v ?? "");
const letter = n => (n > 26 ? letter(Math.floor((n - 1) / 26)) : "") + String.fromCharCode(65 + (n - 1) % 26);

function sheetName(wb, key) {
  const base = label(key).replace(/[\\\/?*\[\]:]/g, " ").slice(0, 28) || "Register";
  let name = base, i = 2;
  while (wb.getWorksheet(name) || name === "Dashboard") name = base + " " + i++;
  return name;
}
function table(wb, key, heads, rows) {
  const ws = wb.addWorksheet(sheetName(wb, key), { views: [{ state: "frozen", ySplit: 1 }], pageSetup: { orientation: "landscape", paperSize: 8, fitToPage: true, fitToWidth: 1, fitToHeight: 0 } });
  heads.forEach((h, i) => Object.assign(ws.getCell(1, i + 1), { value: h, fill: fill("FF16305C"), font: { bold: true, color: { argb: "FFFFFFFF" } }, border: BOX, alignment: { wrapText: true, vertical: "middle" } }));
  rows.forEach((r, n) => r.forEach((v, i) => Object.assign(ws.getCell(n + 2, i + 1), { value: v || null, border: BOX, alignment: { wrapText: true, vertical: "top" } })));
  heads.forEach((h, i) => ws.getColumn(i + 1).width = Math.min(60, Math.max(8, h.length + 2, ...rows.slice(0, 40).map(r => Math.min(60, String(r[i] ?? "").length)))));
  ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: heads.length } };
  return ws;
}
// Builds register sheets from any document: lists of objects become tables, other lists go to Notes.
function workbookFrom(ExcelJS, o) {
  const wb = new ExcelJS.Workbook(), lists = [], notes = [];
  const walk = (obj, prefix) => Object.entries(obj || {}).forEach(([key, v]) => {
    if (Array.isArray(v) && v.length && v.every(x => x && typeof x === "object" && !Array.isArray(x))) lists.push([prefix + key, v]);
    else if (Array.isArray(v)) v.forEach(x => plain(x) && notes.push([label(prefix + key), plain(x)]));
    else if (v && typeof v === "object") walk(v, prefix + key + " ");
    else if (plain(v) && key !== "title") notes.push([label(prefix + key), plain(v)]);
  });
  walk(o, "");
  // The list to follow up comes first: actions if the document has them, otherwise the longest list.
  lists.sort((a, b) => /action/i.test(b[0]) - /action/i.test(a[0]) || b[1].length - a[1].length);
  if (!lists.length && notes.length) lists.push(["items", notes.splice(0).map(([topic, text]) => ({ topic, text }))]);
  lists.forEach(([key, rows]) => {
    const keys = [...new Set(rows.flatMap(r => Object.keys(r)))].filter(k => rows.some(r => plain(r[k]) !== ""));
    table(wb, key, keys.map(label), rows.map(r => keys.map(k => plain(r[k]))));
  });
  if (notes.length) table(wb, "Notes", ["Topic", "Text"], notes);
  return wb;
}
// The register is the first list built here, or the longest table of a ready workbook.
function register(wb, ready) {
  const found = wb.worksheets.map(ws => {
    for (let h = 1; h <= Math.min(10, ws.rowCount); h++) {
      const heads = [];
      ws.getRow(h).eachCell((c, i) => { heads[i] = plain(c.value).trim(); });
      if (new Set(heads.filter(Boolean)).size >= (ready ? 3 : 1)) {
        let last = ws.rowCount;
        while (last > h && !ws.getRow(last).values.some(v => plain(v).trim())) last--;
        return { ws, head: h, last, heads };
      }
    }
    return null;
  }).filter(x => x && x.last > x.head);
  return ready ? found.sort((a, b) => (b.last - b.head) - (a.last - a.head))[0] : found[0];
}

export async function buildSmartXlsx(ExcelJS, PizZip, o, readyWorkbook) {
  const wb = readyWorkbook || workbookFrom(ExcelJS, o), src = register(wb, Boolean(readyWorkbook));
  if (!src) { if (readyWorkbook) return wb.xlsx.writeBuffer(); throw Error("This document has no rows to export."); }
  const { ws, head, last, heads } = src, first = head + 1, total = last - head;
  wb.calcProperties.fullCalcOnLoad = true;
  const values = col => Array.from({ length: total }, (_, i) => plain(ws.getCell(first + i, col).value).trim());
  let width = heads.length - 1;
  const find = re => heads.findIndex(h => h && re.test(h));
  const addColumn = (name, size) => {
    width++;
    const h = ws.getCell(head, width);
    Object.assign(h, { value: name, fill: fill("FF0E7490"), font: { bold: true, color: { argb: "FFFFFFFF" } }, border: BOX, alignment: { wrapText: true, vertical: "middle" } });
    ws.getColumn(width).width = size;
    return width;
  };
  let status = find(/^(action )?status$/i);
  if (status < 1 || !values(status).every(v => !v || STATUS.some(s => s[0] === v))) status = addColumn("Action status", 15);
  let due = find(/^(due( date)?|action due|target date)$/i);
  if (due < 1 || values(due).some(v => v && !/^\d{4}-\d{2}-\d{2}/.test(v))) due = addColumn("Due date (enter)", 16);
  for (let r = first; r <= last; r++) {
    const s = ws.getCell(r, status);
    if (!plain(s.value)) s.value = "Open";
    s.dataValidation = { type: "list", allowBlank: false, formulae: ['"' + STATUS.map(x => x[0]).join(",") + '"'] };
    s.border = BOX;
    Object.assign(ws.getCell(r, due), { numFmt: "dd.mm.yyyy", border: BOX, fill: fill("FFFFF7D6") });
  }
  const S = letter(status), D = letter(due), name = "'" + ws.name.replace(/'/g, "''") + "'";
  const range = col => `${name}!$${col}$${first}:$${col}$${last}`;
  ws.addConditionalFormatting({ ref: `${S}${first}:${S}${last}`, rules: STATUS.map(([text, bg], i) => ({ type: "expression", priority: i + 1, formulae: [`$${S}${first}="${text}"`], style: { fill: { type: "pattern", pattern: "solid", bgColor: { argb: bg } }, font: { bold: true, color: { argb: "FFFFFFFF" } } } })) });

  // Group the dashboard by the first column that splits the rows into a few readable groups.
  let group = 0, groups = [];
  for (const re of [/priority|severity|risk|verdict|rating|level/i, /responsib|owner|categor|discipline|topic|section|area|standard|clause|type/i]) {
    for (let i = 1; i < heads.length && !group; i++) {
      if (!heads[i] || !re.test(heads[i]) || i === status) continue;
      const v = values(i), kinds = [...new Set(v.filter(Boolean))];
      if (kinds.length >= 2 && kinds.length <= 15 && kinds.every(k => k.length <= 60 && !k.includes("\n"))) { group = i; groups = kinds; }
    }
  }

  const dash = wb.addWorksheet("Dashboard", { views: [{ showGridLines: false }], pageSetup: { orientation: "landscape", paperSize: 9, fitToPage: true, fitToWidth: 1, fitToHeight: 0 } });
  dash.orderNo = -1;
  wb.views = [{ activeTab: 0 }];
  dash.getColumn(1).width = 40; for (let c = 2; c <= 5; c++) dash.getColumn(c).width = 13; dash.getColumn(6).width = 3; for (let c = 7; c <= 19; c++) dash.getColumn(c).width = 10;
  for (let r = 1; r <= 56; r++) for (let c = 1; c <= 19; c++) Object.assign(dash.getCell(r, c), { fill: fill("FF070B18"), font: { name: "Segoe UI", color: { argb: "FFE6F1FF" } } });
  const th = (r, c, value) => Object.assign(dash.getCell(r, c), { value, fill: fill("FF16305C"), font: { name: "Segoe UI", bold: true, color: { argb: "FF7DF9FF" } }, alignment: { vertical: "middle", wrapText: true } });
  dash.getCell("A1").value = o.title || o.document_title || "Dashboard"; dash.getCell("A1").font = { name: "Segoe UI", bold: true, size: 16, color: { argb: "FF7DF9FF" } };
  dash.getCell("A2").value = `Change the status on the "${ws.name}" sheet: this page is recalculated.`;
  dash.getCell("A2").font = { name: "Segoe UI", italic: true, color: { argb: "FF9FB4FF" } };

  const counts = STATUS.map(([text]) => values(status).filter(v => (v || "Open") === text).length);
  th(4, 1, "Status"); th(4, 2, "Items");
  STATUS.forEach(([text, bg], i) => {
    Object.assign(dash.getCell(5 + i, 1), { value: text, fill: fill(bg), font: { name: "Segoe UI", bold: true, color: { argb: "FFFFFFFF" } } });
    dash.getCell(5 + i, 2).value = f(`COUNTIF(${range(S)},A${5 + i})`, counts[i]);
  });
  const done = counts[0], applicable = total - counts[2];
  [["ITEMS", "SUM(B5:B8)", total, "0", "FF7DF9FF"], ["DONE", "B5", done, "0", "FF5CFFB1"],
   ["OVERDUE", `COUNTIFS(${range(D)},"<"&TODAY(),${range(S)},"Open")+COUNTIFS(${range(D)},"<"&TODAY(),${range(S)},"In progress")`, 0, "0", "FFFF7A9C"],
   ["COMPLETION", "IF(SUM(B5:B8)-B7=0,0,B5/(SUM(B5:B8)-B7))", applicable ? done / applicable : 0, "0%", "FFB28DFF"]].forEach(([text, formula, result, numFmt, ink], i) => {
    const c = 7 + i * 3, edge = { style: "medium", color: { argb: ink } };
    dash.mergeCells(2, c, 2, c + 2); dash.mergeCells(3, c, 6, c + 2);
    const top = dash.getCell(2, c), big = dash.getCell(3, c);
    top.value = text; top.font = { name: "Segoe UI", bold: true, size: 9, color: { argb: "FFC9D8F0" } };
    big.value = f(formula, result); big.numFmt = numFmt; big.font = { name: "Segoe UI", bold: true, size: 36, color: { argb: ink } };
    for (const x of [top, big]) { x.fill = fill("FF101C3A"); x.alignment = { horizontal: "center", vertical: "middle" }; }
    top.border = { top: edge, left: edge, right: edge }; big.border = { bottom: edge, left: edge, right: edge };
  });

  const q = "Dashboard!";
  const pie = doughnut({ name: "Items", cat: q + "$A$5:$A$8", val: q + "$B$5:$B$8", labels: STATUS.map(s => s[0]), values: counts }, STATUS.map(s => s[2]), "Progress");
  let series, heading, rows = 0;
  if (group) {
    const G = letter(group), all = values(group), doneValues = values(status);
    th(11, 1, heads[group]); ["Items", "Done", "Remaining", "Completion"].forEach((t, i) => th(11, 2 + i, t));
    groups.forEach((g, i) => {
      const r = 12 + i, n = all.filter(v => v === g).length, d = all.filter((v, k) => v === g && doneValues[k] === "Done").length;
      dash.getCell(r, 1).value = g;
      dash.getCell(r, 2).value = f(`COUNTIF(${range(G)},A${r})`, n);
      dash.getCell(r, 3).value = f(`COUNTIFS(${range(G)},A${r},${range(S)},"Done")`, d);
      dash.getCell(r, 4).value = f(`B${r}-C${r}`, n - d);
      Object.assign(dash.getCell(r, 5), { value: f(`IF(B${r}=0,0,C${r}/B${r})`, n ? d / n : 0), numFmt: "0%" });
    });
    rows = groups.length;
    const end = 11 + rows, cat = q + `$A$12:$A$${end}`;
    dash.addConditionalFormatting({ ref: "E12:E" + end, rules: [["E12>=0.8", "FF0B8F5A"], ["E12>=0.4", "FF9A6A00"], ["E12<0.4", "FF8E1235"]].map(([t, bg], i) => ({ type: "expression", priority: i + 1, formulae: [t], style: { fill: { type: "pattern", pattern: "solid", bgColor: { argb: bg } }, font: { bold: true, color: { argb: "FFFFFFFF" } } } })) });
    series = [{ name: "Done", color: STATUS[0][2], cat, val: q + `$C$12:$C$${end}`, labels: groups, values: groups.map(() => 0) },
      { name: "Remaining", color: STATUS[3][2], cat, val: q + `$D$12:$D$${end}`, labels: groups, values: groups.map(g => all.filter(v => v === g).length) }];
    heading = heads[group] + ": done and remaining";
  } else {
    series = [{ name: "Items", color: ["7DF9FF", "1D4ED8"], cat: q + "$A$5:$A$8", val: q + "$B$5:$B$8", labels: STATUS.map(s => s[0]), values: counts }];
    heading = "Items by status";
  }
  return withCharts(wb, PizZip, [{ xml: pie, from: [6, 8], to: [15, 27] }, { xml: bars(series, heading), from: [6, 28], to: [18, 28 + Math.max(18, rows * 2)] }], dash.id);
}
