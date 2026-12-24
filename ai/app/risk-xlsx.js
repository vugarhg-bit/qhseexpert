// Risk assessment as an Excel workbook: dashboard, live risk matrix (heat map) and a register with formulas.
import { doughnut, bars, withCharts } from "./training-xlsx.js?v=2";

const list = v => (Array.isArray(v) ? v : v ? [v] : []).map(String).filter(Boolean);
const lines = v => list(v).map(x => "- " + x).join("\n");
const fill = argb => ({ type: "pattern", pattern: "solid", fgColor: { argb } });
const thin = { style: "thin", color: { argb: "FFBFBFBF" } }, BOX = { top: thin, bottom: thin, left: thin, right: thin };
const f = (formula, result) => ({ formula, result });
const rule = (priority, formula, bg, ink = "FFFFFFFF") => ({ type: "expression", priority, formulae: [formula], style: { fill: { type: "pattern", pattern: "solid", bgColor: { argb: bg } }, font: { bold: true, color: { argb: ink } } } });

function scale(matrix) {
  const small = /3\s*[x×]\s*3/i.test(String(matrix || ""));
  const bands = small
    ? [["High", 6, "FFC62828"], ["Medium", 3, "FFF9A825"], ["Low", 0, "FF2E7D32"]]
    : [["Intolerable", 17, "FF6A0F2B"], ["High", 10, "FFC62828"], ["Medium", 5, "FFF9A825"], ["Low", 0, "FF2E7D32"]];
  return { size: small ? 3 : 5, bands, of: v => bands.find(b => v >= b[1])[0] };
}
const bandFormula = (s, cell) => s.bands.slice(0, -1).reduceRight((rest, [name, min]) => `IF(${cell}>=${min},"${name}",${rest})`, `"${s.bands.at(-1)[0]}"`);

export async function buildRiskXlsx(ExcelJS, PizZip, o) {
  const hazards = o.hazard_scenarios || [], s = scale(o.risk_matrix), total = hazards.length;
  if (!total) throw Error("This risk assessment has no hazard rows to export.");
  const last = total + 41; // spare rows so that new hazards are counted too
  const wb = new ExcelJS.Workbook();
  wb.calcProperties.fullCalcOnLoad = true;
  const page = { orientation: "landscape", paperSize: 9, fitToPage: true, fitToWidth: 1, fitToHeight: 0 };
  const dash = wb.addWorksheet("Dashboard", { views: [{ showGridLines: false }], pageSetup: page });
  const reg = wb.addWorksheet("Register", { views: [{ state: "frozen", ySplit: 1, xSplit: 2 }], pageSetup: { ...page, paperSize: 8 } });

  const HEADS = ["No.", "Work step", "Hazard and how it harms", "Persons exposed", "Consequences", "Existing controls", "L", "S", "Initial risk", "Initial band", "Additional controls", "Owner", "Due", "Action status", "Verification", "L after", "S after", "Residual risk", "Residual band"];
  [6, 24, 36, 18, 26, 40, 5, 5, 9, 12, 40, 18, 14, 13, 28, 8, 8, 10, 13].forEach((w, i) => reg.getColumn(i + 1).width = w);
  HEADS.forEach((h, i) => Object.assign(reg.getCell(1, i + 1), { value: h, fill: fill("FF16305C"), font: { bold: true, color: { argb: "FFFFFFFF" } }, border: BOX, alignment: { wrapText: true, vertical: "middle" } }));
  const score = (l, v) => Number(l) > 0 && Number(v) > 0 ? Number(l) * Number(v) : 0;
  const calc = (n, a, b, value) => f(`IF(OR(${a}${n}="",${b}${n}=""),"",${a}${n}*${b}${n})`, value || "");
  const word = (n, col, value) => f(`IF(${col}${n}="","",${bandFormula(s, col + n)})`, value ? s.of(value) : "");
  for (let n = 2; n <= last; n++) {
    const h = hazards[n - 2];
    const first = score(h?.initial_likelihood, h?.initial_severity), after = score(h?.residual_likelihood, h?.residual_severity);
    const values = [h ? n - 1 : null, h?.work_step, h ? [h.hazard_category, h.hazard_source, h.exposure_mechanism].filter(Boolean).join(". ") : null,
      h && list(h.persons_exposed).join(", "), h && list(h.potential_consequences).join(", "), h && lines(h.existing_controls),
      Number(h?.initial_likelihood) || null, Number(h?.initial_severity) || null, calc(n, "G", "H", first), word(n, "I", first),
      h && lines(h.additional_controls), h?.control_owner, h?.action_due, h ? "Open" : null, h?.verification,
      Number(h?.residual_likelihood) || null, Number(h?.residual_severity) || null, calc(n, "P", "Q", after), word(n, "R", after)];
    values.forEach((v, i) => Object.assign(reg.getCell(n, i + 1), { value: v || (v === 0 ? 0 : null), border: BOX, alignment: { wrapText: true, vertical: "top" } }));
    for (const c of ["G", "H", "P", "Q"]) {
      reg.getCell(c + n).dataValidation = { type: "whole", operator: "between", formulae: [1, s.size], allowBlank: true, showErrorMessage: true, error: "Enter a whole number from 1 to " + s.size };
      reg.getCell(c + n).fill = fill("FFFFF7D6");
    }
    reg.getCell("N" + n).dataValidation = { type: "list", allowBlank: true, formulae: ['"Open,In progress,Done"'] };
  }
  reg.autoFilter = "A1:S" + last;
  for (const col of ["J", "S"]) reg.addConditionalFormatting({ ref: `${col}2:${col}${last}`, rules: s.bands.map(([name, , bg], i) => rule(i + 1, `$${col}2="${name}"`, bg)) });
  reg.addConditionalFormatting({ ref: "N2:N" + last, rules: [rule(1, '$N2="Done"', "FF0B8F5A")] });

  const col = c => `Register!$${c}$2:$${c}$${last}`;
  dash.getColumn(1).width = 22; for (let c = 2; c <= 6; c++) dash.getColumn(c).width = 11; for (let c = 7; c <= 19; c++) dash.getColumn(c).width = 10;
  const BOTTOM = 56;
  for (let r = 1; r <= BOTTOM; r++) for (let c = 1; c <= 19; c++) Object.assign(dash.getCell(r, c), { fill: fill("FF070B18"), font: { name: "Segoe UI", color: { argb: "FFE6F1FF" } } });
  const head = (r, c, value) => Object.assign(dash.getCell(r, c), { value, fill: fill("FF16305C"), font: { name: "Segoe UI", bold: true, color: { argb: "FF7DF9FF" } }, alignment: { horizontal: c > 1 ? "center" : "left", vertical: "middle", wrapText: true } });
  dash.getCell("A1").value = o.title || "Risk Assessment"; dash.getCell("A1").font = { name: "Segoe UI", bold: true, size: 16, color: { argb: "FF7DF9FF" } };
  dash.getCell("A2").value = "Change L or S on the Register sheet: everything here is recalculated.";
  dash.getCell("A2").font = { name: "Segoe UI", italic: true, color: { argb: "FF9FB4FF" } };

  // Risk bands, before and after the controls.
  head(4, 1, "Risk band"); head(4, 2, "Initial"); head(4, 3, "Residual");
  const count = (field, l, v) => hazards.filter(h => s.of(score(h[l], h[v])) === field && score(h[l], h[v])).length;
  const initial = s.bands.map(b => count(b[0], "initial_likelihood", "initial_severity")), residual = s.bands.map(b => count(b[0], "residual_likelihood", "residual_severity"));
  s.bands.forEach(([name, , bg], i) => {
    const n = 5 + i;
    Object.assign(dash.getCell(n, 1), { value: name, fill: fill(bg), font: { name: "Segoe UI", bold: true, color: { argb: "FFFFFFFF" } } });
    dash.getCell(n, 2).value = f(`COUNTIF(${col("J")},A${n})`, initial[i]); dash.getCell(n, 3).value = f(`COUNTIF(${col("S")},A${n})`, residual[i]);
  });
  const end = 4 + s.bands.length;

  // Heat maps: how many hazards sit in every cell of the matrix.
  const heat = (top, label, l, v, lk, sk) => {
    head(top, 1, label); for (let x = 1; x <= s.size; x++) head(top, 1 + x, "Severity " + x);
    for (let i = 0; i < s.size; i++) {
      const like = s.size - i, row = top + 1 + i;
      head(row, 1, "Likelihood " + like);
      for (let sev = 1; sev <= s.size; sev++) {
        const bg = s.bands.find(b => like * sev >= b[1])[2];
        Object.assign(dash.getCell(row, 1 + sev), {
          value: f(`COUNTIFS(${col(l)},${like},${col(v)},${sev})`, hazards.filter(h => Number(h[lk]) === like && Number(h[sk]) === sev).length),
          fill: fill(bg), font: { name: "Segoe UI", bold: true, size: 14, color: { argb: "FFFFFFFF" } }, numFmt: '0;;""', alignment: { horizontal: "center", vertical: "middle" },
          border: { top: { style: "medium", color: { argb: "FF070B18" } }, left: { style: "medium", color: { argb: "FF070B18" } }, bottom: { style: "medium", color: { argb: "FF070B18" } }, right: { style: "medium", color: { argb: "FF070B18" } } } });
      }
      dash.getRow(row).height = 24;
    }
  };
  heat(11, "Before controls", "G", "H", "initial_likelihood", "initial_severity");
  heat(19, "After controls", "P", "Q", "residual_likelihood", "residual_severity");

  const sum = a => a.reduce((x, y) => x + y, 0), before = sum(hazards.map(h => score(h.initial_likelihood, h.initial_severity))), afterAll = sum(hazards.map(h => score(h.residual_likelihood, h.residual_severity)));
  const high = s.size === 3 ? 6 : 10;
  [["HAZARDS", `COUNT(${col("I")})`, total, "0", "FF7DF9FF"],
   ["HIGH RISKS BEFORE", `COUNTIF(${col("I")},">=${high}")`, hazards.filter(h => score(h.initial_likelihood, h.initial_severity) >= high).length, "0", "FFFF7A9C"],
   ["HIGH RISKS AFTER", `COUNTIF(${col("R")},">=${high}")`, hazards.filter(h => score(h.residual_likelihood, h.residual_severity) >= high).length, "0", "FFFFE66D"],
   ["RISK REDUCTION", `IF(SUM(${col("I")})=0,0,1-SUM(${col("R")})/SUM(${col("I")}))`, before ? 1 - afterAll / before : 0, "0%", "FF5CFFB1"]].forEach(([label, formula, result, numFmt, ink], i) => {
    const c = 7 + i * 3, edge = { style: "medium", color: { argb: ink } };
    dash.mergeCells(2, c, 2, c + 2); dash.mergeCells(3, c, 6, c + 2);
    const top = dash.getCell(2, c), big = dash.getCell(3, c);
    top.value = label; top.font = { name: "Segoe UI", bold: true, size: 9, color: { argb: "FFC9D8F0" } };
    big.value = f(formula, result); big.numFmt = numFmt; big.font = { name: "Segoe UI", bold: true, size: 36, color: { argb: ink } };
    for (const x of [top, big]) { x.fill = fill("FF101C3A"); x.alignment = { horizontal: "center", vertical: "middle" }; }
    top.border = { top: edge, left: edge, right: edge }; big.border = { bottom: edge, left: edge, right: edge };
  });

  const labels = s.bands.map(b => b[0]), cat = `Dashboard!$A$5:$A$${end}`;
  const shades = { Intolerable: ["E0527A", "5A0A22"], High: ["FF7A9C", "B0123F"], Medium: ["FFE66D", "C98A00"], Low: ["5CFFB1", "0B8F5A"] };
  const pie = doughnut({ name: "Residual", cat, val: `Dashboard!$C$5:$C$${end}`, labels, values: residual }, labels.map(x => shades[x]), "Residual risk after controls");
  const compare = bars([
    { name: "Initial", color: ["FF7A9C", "B0123F"], cat, val: `Dashboard!$B$5:$B$${end}`, labels, values: initial },
    { name: "Residual", color: ["5CFFB1", "0B8F5A"], cat, val: `Dashboard!$C$5:$C$${end}`, labels, values: residual }], "Before and after controls", "clustered");
  return withCharts(wb, PizZip, [{ xml: pie, from: [6, 8], to: [15, 27] }, { xml: compare, from: [6, 28], to: [18, 50] }]);
}
