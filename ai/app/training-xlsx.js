// Training matrix as an Excel workbook: dashboard with native charts, records with formulas, role matrix, refresher rules.
// ExcelJS cannot draw charts, so the chart parts are added to the file afterwards (PizZip).
const esc = v => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const months = text => { const m = /every (\d+)/i.exec(text || ""); return m ? Number(m[1]) * 12 : /every year/i.test(text || "") ? 12 : 0; };
const HEAD = { type: "pattern", pattern: "solid", fgColor: { argb: "FF1F4E79" } }, WHITE = { bold: true, color: { argb: "FFFFFFFF" } };
const thin = { style: "thin", color: { argb: "FFBFBFBF" } }, BOX = { top: thin, bottom: thin, left: thin, right: thin };
function header(ws, row, values) {
  values.forEach((v, i) => { const c = ws.getCell(row, i + 1); c.value = v; c.fill = HEAD; c.font = WHITE; c.border = BOX; c.alignment = { wrapText: true, vertical: "middle" }; });
}
const put = (ws, r, c, value, extra = {}) => { const x = ws.getCell(r, c); x.value = value; x.border = BOX; x.alignment = { wrapText: true, vertical: "top" }; Object.assign(x, extra); return x; };
const f = (formula, result) => ({ formula, result });

export function trainingRows(o) {
  const rule = new Map((o.refresher_and_evidence || []).map(r => [r.training, months(r.typical_refresher_to_confirm)]));
  return (o.training_records || []).flatMap(r => String(r.required_training || "").split(/\s*;\s*/).filter(Boolean)
    .map(t => ({ name: r.name || "", role: r.role || "", training: t, months: rule.get(t) ?? 0 })));
}

const color = c => `<c:spPr><a:solidFill><a:srgbClr val="${c}"/></a:solidFill></c:spPr>`;
const strCache = list => `<c:strCache><c:ptCount val="${list.length}"/>${list.map((v, i) => `<c:pt idx="${i}"><c:v>${esc(v)}</c:v></c:pt>`).join("")}</c:strCache>`;
const numCache = list => `<c:numCache><c:formatCode>General</c:formatCode><c:ptCount val="${list.length}"/>${list.map((v, i) => `<c:pt idx="${i}"><c:v>${v}</c:v></c:pt>`).join("")}</c:numCache>`;
const series = (i, s, extra = "") => `<c:ser><c:idx val="${i}"/><c:order val="${i}"/><c:tx><c:v>${esc(s.name)}</c:v></c:tx>${s.color ? glow(s.color[0], s.color[1]) : ""}${extra}<c:cat><c:strRef><c:f>${s.cat}</c:f>${strCache(s.labels)}</c:strRef></c:cat><c:val><c:numRef><c:f>${s.val}</c:f>${numCache(s.values)}</c:numRef></c:val></c:ser>`;
const text = (size, c, bold) => `<c:txPr><a:bodyPr/><a:lstStyle/><a:p><a:pPr><a:defRPr sz="${size}" b="${bold ? 1 : 0}"><a:solidFill><a:srgbClr val="${c}"/></a:solidFill></a:defRPr></a:pPr><a:endParaRPr lang="en-US"/></a:p></c:txPr>`;
const glow = (from, to) => `<c:spPr><a:gradFill rotWithShape="1"><a:gsLst><a:gs pos="0"><a:srgbClr val="${from}"/></a:gs><a:gs pos="100000"><a:srgbClr val="${to}"/></a:gs></a:gsLst><a:lin ang="5400000" scaled="0"/></a:gradFill><a:sp3d prstMaterial="plastic"><a:bevelT w="88900" h="50800"/></a:sp3d></c:spPr>`;
const title = t => `<c:title><c:tx><c:rich><a:bodyPr/><a:p><a:pPr><a:defRPr sz="1400" b="1"/></a:pPr><a:r><a:rPr lang="en-US" sz="1400" b="1"><a:solidFill><a:srgbClr val="7DF9FF"/></a:solidFill></a:rPr><a:t>${esc(t)}</a:t></a:r></a:p></c:rich></c:tx><c:layout/><c:overlay val="0"/></c:title>`;
const none = `<c:spPr><a:noFill/><a:ln><a:noFill/></a:ln></c:spPr>`;
const chartDoc = (heading, view, plot) => `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><c:roundedCorners val="1"/><c:chart>${title(heading)}<c:autoTitleDeleted val="0"/>${view}<c:floor><c:thickness val="0"/>${none}</c:floor><c:sideWall><c:thickness val="0"/>${none}</c:sideWall><c:backWall><c:thickness val="0"/>${none}</c:backWall><c:plotArea><c:layout/>${plot}${none}</c:plotArea><c:legend><c:legendPos val="b"/><c:layout/><c:overlay val="0"/>${text(1000, "E6F1FF")}</c:legend><c:plotVisOnly val="1"/></c:chart><c:spPr><a:gradFill><a:gsLst><a:gs pos="0"><a:srgbClr val="101C3A"/></a:gs><a:gs pos="100000"><a:srgbClr val="070B18"/></a:gs></a:gsLst><a:lin ang="5400000" scaled="0"/></a:gradFill><a:ln w="19050"><a:solidFill><a:srgbClr val="2BD9FE"/></a:solidFill></a:ln></c:spPr>${text(1000, "C9D8F0")}</c:chartSpace>`;
export function doughnut(s, colors, heading = "Training status") {
  const points = colors.map((c, i) => `<c:dPt><c:idx val="${i}"/><c:bubble3D val="0"/><c:explosion val="${i === colors.length - 1 ? 0 : 12}"/>${glow(c[0], c[1])}</c:dPt>`).join("");
  const labels = `<c:dLbls><c:numFmt formatCode="0%;;;" sourceLinked="0"/>${text(1200, "FFFFFF", true)}<c:dLblPos val="bestFit"/><c:showLegendKey val="0"/><c:showVal val="0"/><c:showCatName val="0"/><c:showSerName val="0"/><c:showPercent val="1"/><c:showBubbleSize val="0"/><c:showLeaderLines val="1"/></c:dLbls>`;
  return chartDoc(heading,'<c:view3D><c:rotX val="35"/><c:rotY val="40"/><c:perspective val="30"/></c:view3D>', `<c:pie3DChart><c:varyColors val="1"/>${series(0, s, points + labels)}</c:pie3DChart>`);
}
export function bars(list, heading = "Each training: valid against missing", grouping = "stacked") {
  const axis = (tag, id, cross, pos, grid) => `<c:${tag}><c:axId val="${id}"/><c:scaling><c:orientation val="${tag === "catAx" ? "maxMin" : "minMax"}"/></c:scaling><c:delete val="0"/><c:axPos val="${pos}"/>${grid}<c:numFmt formatCode="General" sourceLinked="1"/><c:majorTickMark val="none"/><c:minorTickMark val="none"/><c:tickLblPos val="nextTo"/><c:spPr><a:ln><a:solidFill><a:srgbClr val="2A3B66"/></a:solidFill></a:ln></c:spPr>${text(1000, "C9D8F0")}<c:crossAx val="${cross}"/><c:crosses val="${tag === "catAx" ? "autoZero" : "max"}"/>${tag === "catAx" ? '<c:auto val="1"/><c:lblAlgn val="ctr"/><c:lblOffset val="100"/>' : '<c:crossBetween val="between"/>'}</c:${tag}>`;
  return chartDoc(heading, '<c:view3D><c:rotX val="12"/><c:rotY val="18"/><c:rAngAx val="1"/></c:view3D>', `<c:bar3DChart><c:barDir val="bar"/><c:grouping val="${grouping}"/><c:varyColors val="0"/>${list.map((s, i) => series(i, s)).join("")}<c:gapWidth val="55"/><c:shape val="cylinder"/><c:axId val="501"/><c:axId val="502"/></c:bar3DChart>${axis("catAx", 501, 502, "l", "")}${axis("valAx", 502, 501, "b", '<c:majorGridlines><c:spPr><a:ln><a:solidFill><a:srgbClr val="1D2A4D"/></a:solidFill></a:ln></c:spPr></c:majorGridlines>')}`);
}
const anchor = (n, from, to) => `<xdr:twoCellAnchor><xdr:from><xdr:col>${from[0]}</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>${from[1]}</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:from><xdr:to><xdr:col>${to[0]}</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>${to[1]}</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:to><xdr:graphicFrame macro=""><xdr:nvGraphicFramePr><xdr:cNvPr id="${n + 1}" name="Chart ${n}"/><xdr:cNvGraphicFramePr/></xdr:nvGraphicFramePr><xdr:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/></xdr:xfrm><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/chart"><c:chart xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" r:id="rId${n}"/></a:graphicData></a:graphic></xdr:graphicFrame><xdr:clientData/></xdr:twoCellAnchor>`;
const rels = list => `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${list.map(([id, type, target]) => `<Relationship Id="${id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/${type}" Target="${target}"/>`).join("")}</Relationships>`;

// sampleDate(row) is used only to make filled-in demonstration files.
export async function buildTrainingXlsx(ExcelJS, PizZip, o, sampleDate) {
  const rows = trainingRows(o), trainings = (o.training_matrix || []).map(r => r.training).filter(t => rows.some(r => r.training === t));
  const roles = Object.keys((o.training_matrix || [])[0] || {}).filter(k => !["no", "training"].includes(k));
  const last = rows.length + 101, total = rows.length;
  const wb = new ExcelJS.Workbook();
  wb.calcProperties.fullCalcOnLoad = true;
  const dash = wb.addWorksheet("Dashboard", { views: [{ showGridLines: false }], pageSetup: { orientation: "landscape", paperSize: 9, fitToPage: true, fitToWidth: 1, fitToHeight: 0 } });
  const rec = wb.addWorksheet("Records", { views: [{ state: "frozen", ySplit: 1 }], pageSetup: { orientation: "landscape", paperSize: 9, fitToPage: true, fitToWidth: 1, fitToHeight: 0 } });
  const mat = wb.addWorksheet("Matrix", { views: [{ state: "frozen", ySplit: 1, xSplit: 1 }], pageSetup: { orientation: "landscape", paperSize: 9, fitToPage: true, fitToWidth: 1, fitToHeight: 0 } });
  const ref = wb.addWorksheet("Refresher");

  header(rec, 1, ["Name", "Role", "Training", "Date completed (enter)", "Valid for (months)", "Valid until", "Status", "Certificate number"]);
  [24, 24, 52, 18, 12, 14, 16, 20].forEach((w, i) => rec.getColumn(i + 1).width = w);
  for (let n = 2; n <= last; n++) {
    const r = rows[n - 2];
    put(rec, n, 1, r?.name || null); put(rec, n, 2, r?.role || null); put(rec, n, 3, r?.training || null);
    put(rec, n, 4, (r && sampleDate?.(n)) || null, { numFmt: "dd.mm.yyyy", fill: { type: "pattern", pattern: "solid", fgColor: { argb: "FFFFF7D6" } } });
    rec.getCell(n, 4).dataValidation = { type: "date", operator: "greaterThan", formulae: [new Date(Date.UTC(2000, 0, 1))], allowBlank: true, showErrorMessage: true, error: "Enter a date, for example 24.12.2026" };
    put(rec, n, 5, r ? r.months : null);
    put(rec, n, 6, f(`IF(OR(D${n}="",N(E${n})=0),"",EDATE(D${n},E${n}))`, ""), { numFmt: "dd.mm.yyyy" });
    put(rec, n, 7, f(`IF(C${n}="","",IF(D${n}="","Not done",IF(F${n}="","Valid",IF(F${n}<TODAY(),"Expired",IF(F${n}<=TODAY()+30,"Expiring soon","Valid")))))`, r ? "Not done" : ""));
    put(rec, n, 8, null);
  }
  rec.autoFilter = "A1:H" + last;
  const status = [["Valid", "FFC6EFCE", "2E7D32"], ["Expiring soon", "FFFFEB9C", "F9A825"], ["Expired", "FFFFC7CE", "C62828"], ["Not done", "FFE7E6E6", "9E9E9E"]];
  rec.addConditionalFormatting({ ref: "G2:G" + last, rules: status.map(([s, bg], i) => ({ type: "expression", priority: i + 1, formulae: [`$G2="${s}"`], style: { fill: { type: "pattern", pattern: "solid", bgColor: { argb: bg } } } })) });

  const G = `Records!$G$2:$G$${last}`, C = `Records!$C$2:$C$${last}`, A = `Records!$A$2:$A$${last}`;
  [52, 14, 14, 18, 14].forEach((w, i) => dash.getColumn(i + 1).width = w);
  dash.getCell("A1").value = o.title || "Training and Competence Matrix"; dash.getCell("A1").font = { bold: true, size: 16, color: { argb: "FF1F4E79" } };
  dash.getCell("A2").value = "Enter the date completed on the Records sheet: everything on this page is recalculated.";
  dash.getCell("A2").font = { italic: true, color: { argb: "FF666666" } };
  const people = new Set(rows.map(r => r.name).filter(Boolean)).size;
  header(dash, 4, ["Key figure", "Value"]);
  put(dash, 5, 1, "People named"); put(dash, 5, 2, f(`SUMPRODUCT((${A}<>"")/COUNTIF(${A},${A}&""))`, people));
  put(dash, 6, 1, "Required trainings"); put(dash, 6, 2, f(`SUM(B10:B13)`, total));
  put(dash, 7, 1, "Compliance (valid and expiring soon)"); put(dash, 7, 2, f(`IF(B6=0,0,(B10+B11)/B6)`, 0), { numFmt: "0%", font: { bold: true, size: 14 } });
  header(dash, 9, ["Status", "Count"]);
  status.forEach(([s, bg], i) => { put(dash, 10 + i, 1, s, { fill: { type: "pattern", pattern: "solid", fgColor: { argb: bg } } }); put(dash, 10 + i, 2, f(`COUNTIF(${G},A${10 + i})`, i === 3 ? total : 0)); });
  header(dash, 15, ["Training", "Required", "Valid", "Missing or expired", "Compliance"]);
  trainings.forEach((t, i) => {
    const n = 16 + i, need = rows.filter(r => r.training === t).length;
    put(dash, n, 1, t); put(dash, n, 2, f(`COUNTIF(${C},A${n})`, need));
    put(dash, n, 3, f(`COUNTIFS(${C},A${n},${G},"Valid")+COUNTIFS(${C},A${n},${G},"Expiring soon")`, 0));
    put(dash, n, 4, f(`B${n}-C${n}`, need)); put(dash, n, 5, f(`IF(B${n}=0,0,C${n}/B${n})`, 0), { numFmt: "0%" });
  });
  const end = 15 + trainings.length;
  const band = (priority, test, bg) => ({ type: "expression", priority, formulae: [test], style: { fill: { type: "pattern", pattern: "solid", bgColor: { argb: bg } }, font: { bold: true, color: { argb: "FFFFFFFF" } } } });
  dash.addConditionalFormatting({ ref: "E16:E" + end, rules: [band(1, "E16>=0.8", "FF0B8F5A"), band(2, "E16>=0.4", "FF9A6A00"), band(3, "E16<0.4", "FF8E1235")] });
  header(mat, 1, ["Training", ...roles]);
  mat.getColumn(1).width = 56; roles.forEach((r, i) => mat.getColumn(i + 2).width = 18);
  (o.training_matrix || []).forEach((r, i) => { put(mat, i + 2, 1, r.training); roles.forEach((role, k) => put(mat, i + 2, k + 2, r[role], r[role] === "Required" ? { fill: { type: "pattern", pattern: "solid", fgColor: { argb: "FFBDD7EE" } }, font: { bold: true } } : {})); });
  header(ref, 1, ["Training", "Typical refresher (confirm)", "Evidence"]);
  [56, 34, 44].forEach((w, i) => ref.getColumn(i + 1).width = w);
  (o.refresher_and_evidence || []).forEach((r, i) => { put(ref, i + 2, 1, r.training); put(ref, i + 2, 2, r.typical_refresher_to_confirm); put(ref, i + 2, 3, r.evidence); });

  // Dark command-centre look: the whole page, then large figure cards above the charts.
  const fill = argb => ({ type: "pattern", pattern: "solid", fgColor: { argb } });
  const statusInk = ["FF5CFFB1", "FFFFE66D", "FFFF7A9C", "FF9FB4FF"];
  dash.getColumn(6).width = 3; for (let c = 7; c <= 18; c++) dash.getColumn(c).width = 10;
  const bottom = Math.max(end + 2, 30 + Math.max(20, trainings.length * 2));
  for (let r = 1; r <= bottom; r++) for (let c = 1; c <= 19; c++) {
    const x = dash.getCell(r, c), head = (r === 4 && c < 3) || (r === 9 && c < 3) || (r === 15 && c < 6);
    x.fill = fill(head ? "FF16305C" : x.value !== null && c < 6 && r > 4 ? "FF0E1730" : "FF070B18");
    x.font = { ...(x.font || {}), name: "Segoe UI", color: { argb: head ? "FF7DF9FF" : "FFE6F1FF" } };
    if (x.border) x.border = { bottom: { style: "thin", color: { argb: "FF22345F" } } };
  }
  dash.getCell("A1").font = { name: "Segoe UI", bold: true, size: 18, color: { argb: "FF7DF9FF" } };
  status.forEach((s, i) => { dash.getCell(10 + i, 1).font = { name: "Segoe UI", bold: true, color: { argb: statusInk[i] } }; });
  [["PEOPLE", "B5", people, "0", "FF7DF9FF"], ["REQUIRED TRAININGS", "B6", total, "0", "FFB28DFF"], ["COMPLIANCE", "B7", 0, "0%", "FF5CFFB1"], ["EXPIRED OR NOT DONE", "B12+B13", total, "0", "FFFF7A9C"]].forEach(([label, ref, result, numFmt, ink], i) => {
    const c = 7 + i * 3, edge = { style: "medium", color: { argb: ink } };
    dash.mergeCells(2, c, 2, c + 2); dash.mergeCells(3, c, 6, c + 2);
    const top = dash.getCell(2, c), big = dash.getCell(3, c);
    top.value = label; top.font = { name: "Segoe UI", bold: true, size: 9, color: { argb: "FFC9D8F0" } };
    big.value = f(ref, result); big.numFmt = numFmt; big.font = { name: "Segoe UI", bold: true, size: 36, color: { argb: ink } };
    for (const x of [top, big]) { x.fill = fill("FF101C3A"); x.alignment = { horizontal: "center", vertical: "middle" }; }
    top.border = { top: edge, left: edge, right: edge }; big.border = { bottom: edge, left: edge, right: edge };
  });
  // Add the two charts to the Dashboard sheet.
  const labels = status.map(s => s[0]), cat = `Dashboard!$A$16:$A$${end}`;
  const first = (doughnut({ name: "Trainings", cat: "Dashboard!$A$10:$A$13", val: "Dashboard!$B$10:$B$13", labels, values: [0, 0, 0, total] }, [["5CFFB1", "0B8F5A"], ["FFE66D", "C98A00"], ["FF7A9C", "B0123F"], ["9FB4FF", "3A4A8C"]]));
  const second = (bars([
    { name: "Valid", color: ["5CFFB1", "0B8F5A"], cat, val: `Dashboard!$C$16:$C$${end}`, labels: trainings, values: trainings.map(() => 0) },
    { name: "Missing or expired", color: ["FF7A9C", "B0123F"], cat, val: `Dashboard!$D$16:$D$${end}`, labels: trainings, values: trainings.map(t => rows.filter(r => r.training === t).length) }]));
  return withCharts(wb, PizZip, [{ xml: first, from: [6, 8], to: [15, 27] }, { xml: second, from: [6, 28], to: [18, 28 + Math.max(20, trainings.length * 2)] }]);
}

// Shared by every workbook with a dashboard: adds the native charts to the first sheet.
export async function withCharts(wb, PizZip, charts, sheetId = 1) {
  const zip = new PizZip(await wb.xlsx.writeBuffer());
  charts.forEach((c, i) => zip.file(`xl/charts/chart${i + 1}.xml`, c.xml));
  zip.file("xl/drawings/drawing1.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">${charts.map((c, i) => anchor(i + 1, c.from, c.to)).join("")}</xdr:wsDr>`);
  zip.file("xl/drawings/_rels/drawing1.xml.rels", rels(charts.map((c, i) => ["rId" + (i + 1), "chart", `../charts/chart${i + 1}.xml`])));
  const sheetPath = `xl/worksheets/sheet${sheetId}.xml`, relPath = `xl/worksheets/_rels/sheet${sheetId}.xml.rels`;
  const oldRels = zip.file(relPath)?.asText(), rel = `<Relationship Id="rIdCharts" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" Target="../drawings/drawing1.xml"/>`;
  zip.file(relPath, oldRels ? oldRels.replace("</Relationships>", rel + "</Relationships>") : rels([["rIdCharts", "drawing", "../drawings/drawing1.xml"]]));
  let sheet = zip.file(sheetPath).asText();
  if (!/xmlns:r=/.test(sheet)) sheet = sheet.replace("<worksheet ", '<worksheet xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" ');
  // <drawing> belongs right after the page setup: data bars carry their own extLst inside the sheet.
  const setup = /<pageSetup\b[^>]*\/>(<headerFooter\b[^>]*\/>|<headerFooter[\s\S]*?<\/headerFooter>)?/.exec(sheet), at = setup ? setup.index + setup[0].length : sheet.lastIndexOf("</worksheet>");
  zip.file(sheetPath, sheet.slice(0, at) + '<drawing r:id="rIdCharts"/>' + sheet.slice(at));
  const type = (part, kind) => `<Override PartName="/${part}" ContentType="application/vnd.openxmlformats-officedocument.${kind}+xml"/>`;
  zip.file("[Content_Types].xml", zip.file("[Content_Types].xml").asText().replace("</Types>",
    charts.map((c, i) => type(`xl/charts/chart${i + 1}.xml`, "drawingml.chart")).join("") + type("xl/drawings/drawing1.xml", "drawing") + "</Types>"));
  return zip.generate({ type: "uint8array", compression: "DEFLATE" });
}
