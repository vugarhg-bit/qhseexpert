// HSE KPI report as an Excel workbook (live formulas, native charts) or a Word report.
import { withCharts } from "./training-xlsx.js?v=3";
import { FIELDS, ZERO_WHEN_BLANK, monthsOf, evaluate, monthly, words, format, periodName } from "./kpi-core.js?v=1";

const solid = argb => ({ type: "pattern", pattern: "solid", fgColor: { argb } });
const thin = { style: "thin", color: { argb: "FFD5DDE8" } }, BOX = { top: thin, bottom: thin, left: thin, right: thin };
const NAVY = "FF14213D", WHITE = "FFFFFFFF", INPUT = "FFFFF7D6";
const TONE = { good: ["FFDCF2E3", "FF0D6B32", "16994A"], warn: ["FFFDEFCB", "FF8A5A00", "C98200"], crit: ["FFFADADB", "FF932227", "D93A3F"], na: ["FFEEF1F6", "FF5B6785", "8A94AD"] };
const col = n => String.fromCharCode(64 + n);
function cell(ws, r, c, value, extra = {}) {
  const x = ws.getCell(r, c); x.value = value; x.border = BOX; x.alignment = { vertical: "middle", wrapText: true }; Object.assign(x, extra); return x;
}
const head = (ws, r, values, from = 1) => values.forEach((v, i) => cell(ws, r, from + i, v, { fill: solid(NAVY), font: { bold: true, color: { argb: WHITE } } }));

// ---- chart parts (ExcelJS cannot draw charts) ----
const esc = v => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const fillXml = c => `<a:solidFill><a:srgbClr val="${c}"/></a:solidFill>`;
const cache = (tag, list) => `<c:${tag}>${tag === "numCache" ? "<c:formatCode>General</c:formatCode>" : ""}<c:ptCount val="${list.length}"/>${list.map((v, i) => v === null ? "" : `<c:pt idx="${i}"><c:v>${esc(v)}</c:v></c:pt>`).join("")}</c:${tag}>`;
const seriesXml = (s, i, line, labels, cat) => `<c:ser><c:idx val="${i}"/><c:order val="${i}"/><c:tx><c:v>${esc(s.name)}</c:v></c:tx><c:spPr>${line ? `<a:ln w="31750">${fillXml(s.color)}${s.dash ? '<a:prstDash val="dash"/>' : ""}</a:ln>` : fillXml(s.color)}</c:spPr>${line ? (s.dash ? '<c:marker><c:symbol val="none"/></c:marker>' : `<c:marker><c:symbol val="circle"/><c:size val="6"/><c:spPr>${fillXml(s.color)}</c:spPr></c:marker>`) : '<c:invertIfNegative val="0"/>'}<c:cat><c:strRef><c:f>${cat}</c:f>${cache("strCache", labels)}</c:strRef></c:cat><c:val><c:numRef><c:f>${s.ref}</c:f>${cache("numCache", s.values)}</c:numRef></c:val>${line ? '<c:smooth val="0"/>' : ""}</c:ser>`;
const axis = (tag, id, cross, pos, grid) => `<c:${tag}><c:axId val="${id}"/><c:scaling><c:orientation val="minMax"/></c:scaling><c:delete val="0"/><c:axPos val="${pos}"/>${grid ? `<c:majorGridlines><c:spPr><a:ln>${fillXml("E3E8F0")}</a:ln></c:spPr></c:majorGridlines>` : ""}<c:numFmt formatCode="General" sourceLinked="0"/><c:majorTickMark val="none"/><c:minorTickMark val="none"/><c:tickLblPos val="nextTo"/><c:crossAx val="${cross}"/><c:crosses val="autoZero"/>${tag === "catAx" ? '<c:auto val="1"/><c:lblAlgn val="ctr"/><c:lblOffset val="100"/>' : '<c:crossBetween val="between"/>'}</c:${tag}>`;
function chart(heading, type, list, labels, cat) {
  const line = type === "line", body = list.map((s, i) => seriesXml(s, i, line, labels, cat)).join(""), ids = '<c:axId val="11"/><c:axId val="12"/>';
  const plot = line ? `<c:lineChart><c:grouping val="standard"/><c:varyColors val="0"/>${body}<c:marker val="1"/>${ids}</c:lineChart>`
    : `<c:barChart><c:barDir val="col"/><c:grouping val="stacked"/><c:varyColors val="0"/>${body}<c:gapWidth val="60"/><c:overlap val="100"/>${ids}</c:barChart>`;
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><c:chart><c:title><c:tx><c:rich><a:bodyPr/><a:p><a:pPr><a:defRPr sz="1300" b="1"/></a:pPr><a:r><a:rPr lang="en-US" sz="1300" b="1"/><a:t>${esc(heading)}</a:t></a:r></a:p></c:rich></c:tx><c:overlay val="0"/></c:title><c:autoTitleDeleted val="0"/><c:plotArea><c:layout/>${plot}${axis("catAx", 11, 12, "b", false)}${axis("valAx", 12, 11, "l", true)}</c:plotArea><c:legend><c:legendPos val="b"/><c:overlay val="0"/></c:legend><c:plotVisOnly val="1"/><c:dispBlanksAs val="gap"/></c:chart></c:chartSpace>`;
}

export async function buildKpiXlsx(ExcelJS, PizZip, state) {
  const w = words(state.lang), { t } = w, ev = evaluate(state), months = monthsOf(state.period), byMonth = monthly(ev.data);
  const wb = new ExcelJS.Workbook();
  wb.calcProperties.fullCalcOnLoad = true;
  const page = { orientation: "landscape", paperSize: 9, fitToPage: true, fitToWidth: 1, fitToHeight: 0 };
  const dash = wb.addWorksheet(t("shDash"), { views: [{ showGridLines: false }], pageSetup: { ...page } });
  const data = wb.addWorksheet(t("shData"), { views: [{ state: "frozen", ySplit: 1, xSplit: 1 }], pageSetup: { ...page } });
  const D = `'${t("shData")}'!`;

  // Data sheet: one row per field, one column per month, then helper rows for the charts.
  head(data, 1, [t("ind"), ...w.months]);
  data.getColumn(1).width = 40; for (let c = 2; c <= 13; c++) data.getColumn(c).width = 10;
  const row = {};
  let r = 2;
  for (const [key, group] of FIELDS) {
    if (key === "s") { data.mergeCells(r, 1, r, 13); cell(data, r, 1, t(group), { fill: solid("FFEEF2F8"), font: { bold: true } }); r++; continue; }
    row[key] = r;
    cell(data, r, 1, t("f_" + key));
    for (let i = 0; i < 12; i++) cell(data, r, i + 2, ev.data[key]?.[i] ?? null, { fill: solid(INPUT) });
    r++;
  }
  const rate = (keys, mult, i) => `IF(N(${col(i + 2)}${row.hours})>0,(${keys.map(k => `N(${col(i + 2)}${row[k]})`).join("+")})*${mult}/${col(i + 2)}${row.hours},NA())`;
  r++;
  const helper = {};
  [["ltifr", "LTIFR", ["lti", "fat"], 1e6], ["trir", "TRIR", ["fat", "lti", "mtc"], 2e5]].forEach(([id, label, keys, mult]) => {
    helper[id] = r; cell(data, r, 1, label, { font: { bold: true } });
    for (let i = 0; i < 12; i++) cell(data, r, i + 2, { formula: rate(keys, mult, i), result: byMonth[i][id] ?? { error: "#N/A" } }, { numFmt: "0.00" });
    r++;
  });
  for (const id of ["ltifr", "trir"]) {
    if (state.off.includes(id)) continue;
    helper["t_" + id] = r; cell(data, r, 1, `${t("target")} ${id.toUpperCase()}`);
    r++;
  }

  // Dashboard sheet.
  [46, 18, 16, 22].forEach((width, i) => dash.getColumn(i + 1).width = width);
  dash.getCell("A1").value = `${t("title")}${state.company.trim() ? " · " + state.company.trim() : ""}`;
  dash.getCell("A1").font = { bold: true, size: 18, color: { argb: NAVY } };
  dash.getCell("A2").value = `${periodName(w, state)}. ${t("xlHint")}`;
  dash.getCell("A2").font = { italic: true, size: 9, color: { argb: "FF5B6785" } };
  const first = col(months[0] + 2), last = col(months.at(-1) + 2);
  const span = k => `${D}$${first}$${row[k]}:$${last}$${row[k]}`;
  const used = `${span("hours")},">0"`;
  const sum = k => `SUMIF(${used},${span(k)})`, filled = k => `COUNTIFS(${used},${span(k)},"<>")`;
  const top = 7, shown = ev.rows;
  cell(dash, 4, 1, t("score"), { font: { bold: true } });
  cell(dash, 5, 1, t("monthsUsed"));
  cell(dash, 5, 2, { formula: `COUNTIF(${span("hours")},">0")`, result: ev.sums.n });
  head(dash, top - 1, [t("ind"), t("value"), t("target"), t("status")]);
  shown.forEach((x, i) => {
    const n = top + i, k = x.k;
    // Fields where a blank means "not recorded" must be filled at least once.
    const need = [...k.num, ...(k.den ? [k.den] : [])].filter(f => !ZERO_WHEN_BLANK.includes(f)).map(f => `${filled(f)}=0`);
    const none = ["$B$5=0", ...need, ...(k.den ? [`${sum(k.den)}=0`] : [])];
    const numerator = k.num.map(sum).join("+");
    const expr = k.den ? `(${numerator})/${sum(k.den)}*100` : k.mult ? `(${numerator})*${k.mult}/${sum("hours")}` : numerator;
    cell(dash, n, 1, t("k_" + x.id));
    cell(dash, n, 2, { formula: `IF(OR(${none.join(",")}),"",${expr})`, result: x.value ?? "" }, { numFmt: k.d ? "0." + "0".repeat(k.d) : "0", font: { bold: true } });
    cell(dash, n, 3, x.target, { fill: solid(INPUT) });
    const test = k.dir === "low" ? `IF(B${n}<=C${n},"${t("s_good")}",IF(AND(C${n}>0,B${n}<=C${n}*1.15),"${t("s_warn")}","${t("s_crit")}"))`
      : `IF(B${n}>=C${n},"${t("s_good")}",IF(B${n}>=C${n}*0.9,"${t("s_warn")}","${t("s_crit")}"))`;
    cell(dash, n, 4, { formula: `IF(B${n}="","${t("s_na")}",${test})`, result: t("s_" + x.status) });
  });
  const end = top + Math.max(shown.length, 1) - 1, S = `$D$${top}:$D$${end}`;
  const good = `COUNTIF(${S},"${t("s_good")}")`, warn = `COUNTIF(${S},"${t("s_warn")}")`, crit = `COUNTIF(${S},"${t("s_crit")}")`;
  cell(dash, 4, 2, { formula: `IF(${good}+${warn}+${crit}<3,"—",ROUND((${good}*100+${warn}*50)/(${good}+${warn}+${crit}),0))`, result: ev.score ?? "—" }, { font: { bold: true, size: 20 } });
  cell(dash, 4, 3, { formula: `IF(${sum("fat")}>0,"${t("lvl_crit")}",IF(ISNUMBER(B4),IF(B4>=80,"${t("lvl_good")}",IF(B4>=60,"${t("lvl_warn")}","${t("lvl_crit")}")),"${t("lvl_na")}"))`, result: t("lvl_" + ev.level) });
  dash.addConditionalFormatting({ ref: `D${top}:D${end}`, rules: ["good", "warn", "crit", "na"].map((s, i) => ({ type: "expression", priority: i + 1, formulae: [`$D${top}="${t("s_" + s)}"`], style: { fill: { type: "pattern", pattern: "solid", bgColor: { argb: TONE[s][0] } }, font: { bold: true, color: { argb: TONE[s][1] } } } })) });

  // What to do first: the actions for the indicators that are off target when the file is made.
  let n = end + 2;
  dash.mergeCells(n, 1, n, 4); cell(dash, n, 1, t("todo"), { font: { bold: true, size: 13 } }); n++;
  if (ev.todo.length) {
    head(dash, n, [t("ind"), t("action"), "", t("owner") + " / " + t("due")]); dash.mergeCells(n, 2, n, 3); n++;
    for (const x of ev.todo) {
      cell(dash, n, 1, t("k_" + x.id), { fill: solid(TONE[x.status][0]) });
      dash.mergeCells(n, 2, n, 3); cell(dash, n, 2, t("a_" + x.id)); cell(dash, n, 4, null, { fill: solid(INPUT) });
      dash.getRow(n).height = 66; n++;
    }
  } else { dash.mergeCells(n, 1, n, 4); cell(dash, n, 1, ev.score === null ? t("noData") : t("todoNone")); n++; }

  for (const id of ["ltifr", "trir"]) if (helper["t_" + id]) {
    const at = top + shown.findIndex(x => x.id === id), target = shown.find(x => x.id === id).target;
    for (let i = 0; i < 12; i++) cell(data, helper["t_" + id], i + 2, { formula: `'${t("shDash")}'!$C$${at}`, result: target });
  }
  const cat = `${D}$B$1:$M$1`, ref = rr => `${D}$B$${rr}:$M$${rr}`;
  const charts = [];
  const place = (xml) => { const i = charts.length; charts.push({ xml, from: [5, 2 + i * 16], to: [14, 17 + i * 16] }); };
  for (const [id, title, color] of [["ltifr", t("chLtifr"), "257DE0"], ["trir", t("chTrir"), "F47230"]]) if (helper["t_" + id]) {
    const target = shown.find(x => x.id === id).target;
    place(chart(title, "line", [{ name: id.toUpperCase(), color, ref: ref(helper[id]), values: byMonth.map(m => m[id]) },
      { name: t("target"), color: "8A94AD", dash: true, ref: ref(helper["t_" + id]), values: Array(12).fill(target) }], w.months, cat));
  }
  place(chart(t("chInc"), "bar", [["fat", "14213D"], ["lti", "D93A3F"], ["mtc", "F47230"], ["fa", "257DE0"]].map(([k, color]) => ({ name: t("f_" + k), color, ref: ref(row[k]), values: ev.data[k] || Array(12).fill(null) })), w.months, cat));
  // One printed page for the dashboard; month gaps (#N/A, so the chart line breaks) are not shown.
  dash.pageSetup.fitToHeight = 1;
  dash.pageSetup.printArea = `A1:N${Math.max(n, 3 + charts.length * 16)}`;
  data.addConditionalFormatting({ ref: `B${helper.ltifr}:M${helper.trir}`, rules: [{ type: "expression", priority: 1, formulae: [`ISNA(B${helper.ltifr})`], style: { font: { color: { argb: WHITE } } } }] });
  return withCharts(wb, PizZip, charts);
}

// images: [{ title, data: Uint8Array (PNG), width, height }]
export function buildKpiDocx(lib, state, images = []) {
  const { Document, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, HeadingLevel, ImageRun, ShadingType, Header, Footer, PageNumber, AlignmentType } = lib;
  const w = words(state.lang), { t } = w, ev = evaluate(state);
  const text = (value, run = {}, para = {}) => new Paragraph({ children: [new TextRun({ text: String(value), ...run })], spacing: { after: 100 }, ...para });
  const h = value => new Paragraph({ text: value, heading: HeadingLevel.HEADING_2, spacing: { before: 240, after: 120 }, keepNext: true });
  const table = (widths, header, rows) => new Table({
    width: { size: widths.reduce((a, b) => a + b, 0), type: WidthType.DXA }, columnWidths: widths,
    rows: [header, ...rows].map((cells, i) => new TableRow({
      tableHeader: i === 0, cantSplit: true,
      children: cells.map((c, j) => {
        const value = typeof c === "object" ? c.text : c, shade = i === 0 ? "14213D" : typeof c === "object" ? c.fill : null;
        return new TableCell({
          width: { size: widths[j], type: WidthType.DXA }, margins: { top: 60, bottom: 60, left: 90, right: 90 },
          ...(shade ? { shading: { fill: shade, type: ShadingType.CLEAR, color: "auto" } } : {}),
          children: [new Paragraph({ children: [new TextRun({ text: String(value ?? ""), bold: i === 0, color: i === 0 ? "FFFFFF" : "14213D", size: 18 })] })],
        });
      }),
    })),
  });
  const tinted = (status, value) => ({ text: value, fill: TONE[status][0].slice(2) });
  const sign = x => x.k.dir === "low" ? "≤" : "≥";
  const body = [
    new Paragraph({ text: t("title"), heading: HeadingLevel.TITLE }),
    text([state.company.trim(), periodName(w, state), `${t("monthsUsed")}: ${ev.sums.n}`].filter(Boolean).join(" · "), { color: "5B6785" }),
    text(`${t("score")}: ${ev.score ?? "—"} — ${t("lvl_" + ev.level)}`, { bold: true, size: 32, color: TONE[ev.level][2] }),
    text(`${t("s_good")}: ${ev.count.good} · ${t("s_warn")}: ${ev.count.warn} · ${t("s_crit")}: ${ev.count.crit} · ${t("s_na")}: ${ev.count.na}`),
    ...(ev.fatal ? [text(t("fatal"), { bold: true, color: "D93A3F" })] : []),
    h(t("todo")),
    ...(ev.todo.length ? [table([2400, 4200, 1600, 1400], [t("ind"), t("action"), t("owner"), t("due")], ev.todo.map(x => [tinted(x.status, t("k_" + x.id)), t("a_" + x.id), "", ""]))]
      : [text(ev.score === null ? t("noData") : t("todoNone"))]),
    h(t("table")),
    table([4400, 1600, 1600, 2000], [t("ind"), t("value"), t("target"), t("status")], ev.rows.map(x => [t("k_" + x.id), format(x.value, x.k.d, w.lang), `${sign(x)} ${format(x.target, x.k.d, w.lang)}`, tinted(x.status, t("s_" + x.status))])),
    ...images.flatMap(img => [h(img.title), new Paragraph({ children: [new ImageRun({ type: "png", data: img.data, transformation: { width: img.width, height: img.height }, altText: { name: img.title, title: img.title, description: img.title } })] })]),
    text(t("formulas"), { size: 16, color: "5B6785" }, { spacing: { before: 240 } }),
    text(t("note"), { size: 16, color: "5B6785" }),
  ];
  return new Document({
    styles: { default: { document: { run: { font: "Arial", size: 20 } } } },
    sections: [{
      properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1000, bottom: 1000, left: 1100, right: 1100 } } },
      headers: { default: new Header({ children: [text(`${state.company.trim() || t("title")} · ${periodName(w, state)}`, { size: 16, color: "5B6785" })] }) },
      footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ children: [PageNumber.CURRENT, " / ", PageNumber.TOTAL_PAGES], size: 16 })] })] }) },
      children: body,
    }],
  });
}
