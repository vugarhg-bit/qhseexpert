// Legal compliance register as an Excel workbook, in the layout of the owner's register, with a dashboard.
import { doughnut, bars, withCharts } from "./training-xlsx.js?v=3";

const fill = argb => ({ type: "pattern", pattern: "solid", fgColor: { argb } });
const thin = { style: "thin", color: { argb: "FF9DB2CE" } }, BOX = { top: thin, bottom: thin, left: thin, right: thin };
const f = (formula, result) => ({ formula, result });
const EN = {
  status: ["Compliant", "Partly compliant", "Non-compliant", "Assessment required", "Not applicable"], open: ["Open", "Closed"],
  flags: ["Done", "OVERDUE", "Due within 30 days", "In progress", "No date"], index: "COMPLIANCE INDEX (compliant + half of partly, of applicable)",
  register: "Compliance register", use: "How to use", intl: "International standards", ilo: "Standards and ILO", title: "Legal compliance register",
  heads: ["No.", "Legal / other requirement", "Adopted / updated", "Subject of the requirement", "Applicable department", "Applicable activity", "How compliance is checked", "Existing evidence / record", "Compliance status", "Identified gap", "Action", "Responsible person", "Due date", "Official source / link", "Status", "Days left", "Control"],
  iso: ["No.", "Standard / document", "Standing", "Clause", "Requirement", "Application", "Compliance status", "Identified gap", "Action", "Responsible person", "Due date", "Official source / link"],
  intlHeads: ["Document", "Standing", "Application note", "Official source"], note: ["Note", "Explanation"],
  cards: ["REQUIREMENTS", "COMPLIANCE", "GAPS", "OVERDUE ACTIONS"], pie: "Compliance status", bar: "By responsible person: compliant and remaining", cols: ["Responsible person", "Items", "Compliant", "Remaining"],
  hint: "Choose the compliance status and set the due date on the register sheet: this page is recalculated."
};
const AZ = {
  status: ["Uyğundur", "Qismən uyğundur", "Uyğun deyil", "Qiymətləndirmə tələb olunur", "Tətbiq edilmir"], open: ["Açıq", "Bağlı"],
  flags: ["Tamamlanıb", "GECİKİR", "30 gün qalıb", "İcrada", "Tarix yoxdur"], index: "UYĞUNLUQ İNDEKSİ (uyğun + qismənin yarısı, tətbiq olunanlardan)",
  register: "Uyğunluq Reyestri", use: "İstifadə qaydası", intl: "Beynəlxalq standartlar", ilo: "Standartlar və BƏT", title: "Qanuna uyğunluq reyestri - Legal compliance register",
  heads: ["№", "Qanunvericilik / digər tələb", "Qəbul edilmə / yenilənmə dövrü", "Əsas tələbin mövzusu", "Tətbiq olunan şöbə", "Tətbiq olunan fəaliyyət", "Uyğunluğun yoxlanılması", "Mövcud sübut / qeyd", "Uyğunluq statusu", "Aşkarlanmış boşluq", "Tədbir", "Məsul şəxs", "Son tarix", "Rəsmi mənbə / link", "Status", "Qalan gün", "Nəzarət"],
  iso: ["№", "Standart / sənəd", "Statusu", "Maddə / bölmə", "Tələb / əsas mövzu", "Tətbiqi", "Uyğunluq statusu", "Aşkarlanmış boşluq", "Tədbir", "Məsul şəxs", "Son tarix", "Rəsmi mənbə / link"],
  intlHeads: ["Sənəd", "Status", "Tətbiq qeydi", "Rəsmi mənbə"], note: ["Qeyd", "İzah"],
  cards: ["TƏLƏBLƏR", "UYĞUNLUQ", "BOŞLUQLAR", "GECİKƏN TƏDBİRLƏR"], pie: "Uyğunluq statusu", bar: "Məsul şəxslər üzrə: uyğun və qalan", cols: ["Məsul şəxs", "Sayı", "Uyğundur", "Qalan"],
  hint: "Reyestr vərəqində uyğunluq statusunu seçin və son tarixi yazın: bu səhifə avtomatik hesablanır."
};
const RU = {
  status: ["Соответствует", "Соответствует частично", "Не соответствует", "Требуется оценка", "Не применимо"], open: ["Открыто", "Закрыто"],
  flags: ["Выполнено", "ПРОСРОЧЕНО", "Срок в течение 30 дней", "В работе", "Нет даты"], index: "ИНДЕКС СООТВЕТСТВИЯ (соответствует + половина частичных, из применимых)",
  register: "Реестр соответствия", use: "Как пользоваться", intl: "Международные стандарты", ilo: "Стандарты и МОТ", title: "Реестр законодательных требований",
  heads: ["№", "Законодательное / иное требование", "Принят / обновление", "Предмет требования", "Подразделение", "Вид деятельности", "Как проверяется соответствие", "Подтверждающие записи", "Статус соответствия", "Выявленный пробел", "Действие", "Ответственный", "Срок", "Официальный источник / ссылка", "Статус", "Осталось дней", "Контроль"],
  iso: ["№", "Стандарт / документ", "Положение", "Пункт", "Требование", "Применение", "Статус соответствия", "Выявленный пробел", "Действие", "Ответственный", "Срок", "Официальный источник / ссылка"],
  intlHeads: ["Документ", "Положение", "Применение", "Официальный источник"], note: ["Примечание", "Пояснение"],
  cards: ["ТРЕБОВАНИЯ", "СООТВЕТСТВИЕ", "ПРОБЕЛЫ", "ПРОСРОЧЕННЫЕ ДЕЙСТВИЯ"], pie: "Статус соответствия", bar: "По ответственным: соответствует и остальное", cols: ["Ответственный", "Всего", "Соответствует", "Остаётся"],
  hint: "Выберите статус соответствия и укажите срок на листе реестра: эта страница пересчитается."
};
const COLORS = [["FF0B8F5A", ["5CFFB1", "0B8F5A"]], ["FF9A6A00", ["FFE66D", "C98A00"]], ["FF8E1235", ["FF7A9C", "B0123F"]], ["FF3A4A8C", ["9FB4FF", "3A4A8C"]], ["FF5B6B8C", ["C9D3E8", "5B6B8C"]]];
const WIDTHS = [5, 36, 18, 36, 20, 24, 28, 34, 20, 30, 40, 20, 13, 34, 9, 10, 18];
const link = v => /^https?:\/\/\S+$/.test(v) ? { text: v, hyperlink: v } : v;

function sheet(wb, name, heads, rows, widths, headRow = 1, views) {
  const ws = wb.addWorksheet(name, { views: views || [{ state: "frozen", ySplit: headRow }], pageSetup: { orientation: "landscape", paperSize: 8, fitToPage: true, fitToWidth: 1, fitToHeight: 0, printTitlesRow: headRow + ":" + headRow } });
  widths.forEach((w, i) => ws.getColumn(i + 1).width = w);
  heads.forEach((h, i) => Object.assign(ws.getCell(headRow, i + 1), { value: h, fill: fill("FF1F4E79"), font: { bold: true, color: { argb: "FFFFFFFF" } }, border: BOX, alignment: { horizontal: "center", vertical: "middle", wrapText: true } }));
  ws.getRow(headRow).height = 32;
  rows.forEach((r, n) => r.forEach((v, i) => Object.assign(ws.getCell(headRow + 1 + n, i + 1), { value: link(v) === "" ? null : link(v), border: BOX, alignment: { wrapText: true, vertical: "top" }, ...(n % 2 ? { fill: fill("FFF2F6FC") } : {}) })));
  return ws;
}

export async function buildLegalXlsx(ExcelJS, PizZip, o) {
  const rows = o.legal_register || [];
  if (!rows.length) throw Error("This register has no rows to export.");
  const L = rows.some(r => AZ.status.includes(r.compliance_status)) || /Qanuna/.test(o.title || "") ? AZ : rows.some(r => RU.status.includes(r.compliance_status)) || /Реестр/.test(o.title || "") ? RU : EN;
  const wb = new ExcelJS.Workbook();
  wb.calcProperties.fullCalcOnLoad = true;
  const dash = wb.addWorksheet("Dashboard", { views: [{ showGridLines: false }], pageSetup: { orientation: "landscape", paperSize: 9, fitToPage: true, fitToWidth: 1, fitToHeight: 0 } });

  const first = 4, last = first + rows.length + 19; // spare rows for requirements added later
  const keys = Object.keys(rows[0]);
  const reg = sheet(wb, L.register, L.heads, rows.map(r => keys.map(k => k === "due_date" && /^\d{4}-\d\d-\d\d/.test(r[k]) ? new Date(r[k]) : r[k] ?? "")), WIDTHS, 3, [{ state: "frozen", ySplit: 3, xSplit: 2 }]);
  reg.mergeCells("A1:H1"); reg.mergeCells("I1:O1");
  Object.assign(reg.getCell("A1"), { value: (o.title || L.title), font: { bold: true, size: 14, color: { argb: "FF1F4E79" } }, alignment: { vertical: "middle" } });
  Object.assign(reg.getCell("I1"), { value: `${o.register_number || "REG-001"}   DATE: ${new Date().toISOString().slice(0, 10).split("-").reverse().join(".")}   REV. 0`, font: { bold: true }, alignment: { horizontal: "right", vertical: "middle" } });
  reg.getRow(1).height = 30;
  for (let n = first; n <= last; n++) {
    reg.getCell("I" + n).dataValidation = { type: "list", allowBlank: true, formulae: ['"' + L.status.join(",") + '"'] };
    reg.getCell("O" + n).dataValidation = { type: "list", allowBlank: true, formulae: ['"' + L.open.join(",") + '"'] };
    Object.assign(reg.getCell("M" + n), { numFmt: "dd.mm.yyyy", border: BOX });
  }
  // Equations: days to the due date and what needs control now.
  for (let n = first; n <= last; n++) {
    reg.getCell("P" + n).value = f(`IF(M${n}="","",M${n}-TODAY())`, "");
    reg.getCell("Q" + n).value = f(`IF(B${n}="","",IF(O${n}="${L.open[1]}","${L.flags[0]}",IF(M${n}="","${L.flags[4]}",IF(M${n}<TODAY(),"${L.flags[1]}",IF(M${n}-TODAY()<=30,"${L.flags[2]}","${L.flags[3]}")))))`, n < first + rows.length ? L.flags[4] : "");
    for (const c of ["P", "Q"]) reg.getCell(c + n).border = BOX;
  }
  reg.addConditionalFormatting({ ref: `Q${first}:Q${last}`, rules: [[1, COLORS[2][0]], [2, COLORS[1][0]]].map(([i, argb], n) => ({ type: "expression", priority: 10 + n, formulae: [`$Q${first}="${L.flags[i]}"`], style: { fill: { type: "pattern", pattern: "solid", bgColor: { argb } }, font: { bold: true, color: { argb: "FFFFFFFF" } } } })) });
  reg.autoFilter = "A3:Q" + last;
  reg.addConditionalFormatting({ ref: `I${first}:I${last}`, rules: L.status.map((s, i) => ({ type: "expression", priority: i + 1, formulae: [`$I${first}="${s}"`], style: { fill: { type: "pattern", pattern: "solid", bgColor: { argb: COLORS[i][0] } }, font: { bold: true, color: { argb: "FFFFFFFF" } } } })) });

  sheet(wb, L.use, L.note, (o.how_to_use || []).map(t => { const i = String(t).indexOf(":"); return i > 0 ? [t.slice(0, i), t.slice(i + 1).trim()] : ["", t]; }), [18, 100]);
  sheet(wb, L.intl, L.intlHeads, (o.international_standards || []).map(r => Object.values(r)), [32, 26, 62, 70]);
  sheet(wb, L.ilo, L.iso, (o.standards_and_ilo || []).map(r => Object.values(r)), [5, 34, 24, 18, 46, 46, 22, 24, 28, 18, 13, 60]);

  const q = "'" + L.register + "'!", col = c => `${q}$${c}$${first}:$${c}$${last}`;
  dash.getColumn(1).width = 40; for (let c = 2; c <= 5; c++) dash.getColumn(c).width = 13; dash.getColumn(6).width = 3; for (let c = 7; c <= 19; c++) dash.getColumn(c).width = 10;
  for (let r = 1; r <= 58; r++) for (let c = 1; c <= 19; c++) Object.assign(dash.getCell(r, c), { fill: fill("FF070B18"), font: { name: "Segoe UI", color: { argb: "FFE6F1FF" } } });
  const th = (r, c, value) => Object.assign(dash.getCell(r, c), { value, fill: fill("FF16305C"), font: { name: "Segoe UI", bold: true, color: { argb: "FF7DF9FF" } }, alignment: { vertical: "middle", wrapText: true } });
  dash.getCell("A1").value = o.title || L.title; dash.getCell("A1").font = { name: "Segoe UI", bold: true, size: 14, color: { argb: "FF7DF9FF" } };
  dash.getCell("A2").value = L.hint; dash.getCell("A2").font = { name: "Segoe UI", italic: true, size: 9, color: { argb: "FF9FB4FF" } };

  const counts = L.status.map(s => rows.filter(r => r.compliance_status === s).length);
  th(4, 1, L.pie); th(4, 2, L.cols[1]);
  L.status.forEach((s, i) => {
    Object.assign(dash.getCell(5 + i, 1), { value: s, fill: fill(COLORS[i][0]), font: { name: "Segoe UI", bold: true, color: { argb: "FFFFFFFF" } } });
    dash.getCell(5 + i, 2).value = f(`COUNTIF(${col("I")},A${5 + i})`, counts[i]);
  });
  const applicable = rows.length - counts[4];
  [[L.cards[0], `COUNTA(${col("B")})`, rows.length, "0", "FF7DF9FF"],
   [L.cards[1], "IF(SUM(B5:B8)=0,0,B5/SUM(B5:B8))", applicable ? counts[0] / applicable : 0, "0%", "FF5CFFB1"],
   [L.cards[2], "B6+B7", counts[1] + counts[2], "0", "FFFFE66D"],
   [L.cards[3], `COUNTIFS(${col("M")},"<"&TODAY(),${col("O")},"${L.open[0]}")`, 0, "0", "FFFF7A9C"]].forEach(([text, formula, result, numFmt, ink], i) => {
    const c = 7 + i * 3, edge = { style: "medium", color: { argb: ink } };
    dash.mergeCells(2, c, 2, c + 2); dash.mergeCells(3, c, 6, c + 2);
    const top = dash.getCell(2, c), big = dash.getCell(3, c);
    top.value = text; top.font = { name: "Segoe UI", bold: true, size: 9, color: { argb: "FFC9D8F0" } };
    big.value = f(formula, result); big.numFmt = numFmt; big.font = { name: "Segoe UI", bold: true, size: 36, color: { argb: ink } };
    for (const x of [top, big]) { x.fill = fill("FF101C3A"); x.alignment = { horizontal: "center", vertical: "middle" }; }
    top.border = { top: edge, left: edge, right: edge }; big.border = { bottom: edge, left: edge, right: edge };
  });

  dash.getCell("A10").value = L.index; dash.getCell("A10").font = { name: "Segoe UI", bold: true, size: 9, color: { argb: "FF7DF9FF" } };
  dash.getCell("B10").value = f("IF(SUM(B5:B8)=0,0,(B5+0.5*B6)/SUM(B5:B8))", applicable ? (counts[0] + 0.5 * counts[1]) / applicable : 0); dash.getCell("B10").numFmt = "0%";
  dash.getCell("A10").alignment = { wrapText: true, vertical: "middle" };
  const owners = [...new Set(rows.map(r => r.responsible_person).filter(Boolean))].slice(0, 14);
  th(12, 1, L.cols[0]); L.cols.slice(1).forEach((t, i) => th(12, 2 + i, t));
  owners.forEach((name, i) => {
    const r = 13 + i, n = rows.filter(x => x.responsible_person === name).length, d = rows.filter(x => x.responsible_person === name && x.compliance_status === L.status[0]).length;
    dash.getCell(r, 1).value = name;
    dash.getCell(r, 2).value = f(`COUNTIF(${col("L")},A${r})`, n);
    dash.getCell(r, 3).value = f(`COUNTIFS(${col("L")},A${r},${col("I")},$A$5)`, d);
    dash.getCell(r, 4).value = f(`B${r}-C${r}`, n - d);
  });
  const end = 12 + owners.length, cat = `Dashboard!$A$13:$A$${end}`;
  const pie = doughnut({ name: L.pie, cat: "Dashboard!$A$5:$A$9", val: "Dashboard!$B$5:$B$9", labels: L.status, values: counts }, COLORS.map(c => c[1]), L.pie);
  const chart = bars([
    { name: L.cols[2], color: COLORS[0][1], cat, val: `Dashboard!$C$13:$C$${end}`, labels: owners, values: owners.map(n => rows.filter(x => x.responsible_person === n && x.compliance_status === L.status[0]).length) },
    { name: L.cols[3], color: COLORS[2][1], cat, val: `Dashboard!$D$13:$D$${end}`, labels: owners, values: owners.map(n => rows.filter(x => x.responsible_person === n && x.compliance_status !== L.status[0]).length) }], L.bar);
  return withCharts(wb, PizZip, [{ xml: pie, from: [6, 8], to: [15, 28] }, { xml: chart, from: [6, 29], to: [18, 29 + Math.max(18, owners.length * 2)] }], dash.id);
}
