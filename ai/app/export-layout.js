// Shared layout for the Word and PDF exports (risk assessment and method statement).
// Everything the reader needs comes before the register; only the sign-off follows it.
// Column widths follow the amount of text in each column.
// The same note at the end of every line is written once, as the last line of the cell.
const NOTE = /\s*\(to be confirmed( on site)?\)$/i;
export const sayOnce = list => list.length > 1 && list.every(x => NOTE.test(x)) ? [...list.map(x => x.replace(NOTE, "")), "All of these to be confirmed on site"] : list;
const arr = v => Array.isArray(v) ? v : v === undefined || v === null || v === "" ? [] : [v];
const lines = v => arr(v).flatMap(x => String(typeof x === "object" && x ? Object.entries(x).filter(([, z]) => z !== "" && z != null).map(([k, z]) => k.replace(/_/g, " ") + ": " + (Array.isArray(z) ? z.join(", ") : z)).join("; ") : x).split(/\n+/)).map(x => x.trim()).filter(Boolean);
const TBC = "To be confirmed before issue";
export const shortRisk = v => String(v ?? "").split(/\s+[—–-]\s+(?:proposed|to be)/i)[0].trim();

export function detailPairs(type, obj, intake) {
  const i = intake || {}, first = type === "risk_assessment" ? "Activity" : "Work";
  return [
    [first, i.task || obj.title || TBC], ["Project / client", i.project || TBC],
    ["Location", i.location || TBC], ["Crew", i.people || TBC],
    ["Document no. / revision", i.document_no ? i.document_no + " / Rev " + (i.document_rev ?? 0) : ""], ["Date / review date", ""], ...(i.related_document ? [["Related document", i.related_document], ["Basis of the steps", "Same stages as the method statement"]] : []),
    ["Permits", i.permits || TBC], ["Status", "DRAFT for review by a competent person. Not approved."]
  ];
}
// The four risk assessment formats differ in size, columns and extra tables, not only in name.
const RA_BASIS = { "RA-00": ["Scope", "Work steps", "Risk matrix", "PPE", "Emergency", "Stop work if", "To confirm before issue", "Based on"], "RA-02": ["Scope", "PPE", "Competence", "Emergency", "Stop work if", "Hold points and monitoring", "To confirm before issue"] };
export const raFormat = (type, intake) => type === "risk_assessment" && ["RA-00", "RA-01", "RA-02", "RA-03"].includes(intake && intake.document_template_id) ? intake.document_template_id : type === "risk_assessment" ? "RA-01" : "";
const compactRa = tpl => tpl === "RA-00" || tpl === "RA-02";
export function basisRows(type, obj, tpl = "") {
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
  return map.map(([k, v]) => [k, k === "Standards and references" ? [lines(v).join("; ")].filter(Boolean) : compact(lines(v))]).filter(([k, v]) => v.length && (!RA_BASIS[tpl] || RA_BASIS[tpl].includes(k)));
}
export function register(type, obj, tpl = "") {
  if (type === "risk_assessment") {
    const order = [], seen = {};
    const rows = arr(obj.hazard_scenarios).map(s => {
      const st = String(s.work_step || ""); if (!order.includes(st)) order.push(st);
      const n = order.indexOf(st) + 1; seen[n] = (seen[n] || 0) + 1;
      return [[n + "." + seen[n]], [st], lines([[s.hazard_category, s.hazard_source].filter(Boolean).join(": "), s.exposure_mechanism]), lines(s.persons_exposed), lines(s.potential_consequences), sayOnce(lines(s.existing_controls)), [shortRisk(s.initial_risk)], lines(s.additional_controls), lines(s.control_owner), lines(s.action_due), lines(s.verification), [shortRisk(s.residual_risk)]];
    });
    const pick = f => rows.map(f), hazard = r => r[2], harm = r => [...r[3], ...(r[4].length ? ["May cause: " + r[4].join("; ")] : [])];
    if (tpl === "RA-00") return { title: "Hazards, controls and actions", headers: ["No.", "Activity / step", "Hazard", "Who may be harmed and how", "Controls already in place", "Risk now", "What else is needed", "By whom", "By when", "Risk after", "Done"], bullets: [4, 6], riskCols: [5, 9], widths: [0.035, 0.09, 0.105, 0.09, 0.14, 0.072, 0.206, 0.075, 0.075, 0.072, 0.04], rows: pick(r => [r[0], r[1], hazard(r), harm(r), r[5], r[6], r[7], r[8], r[9], r[11], [""]]) };
    if (tpl === "RA-02") return { title: "Job steps, hazards and precautions", headers: ["No.", "Job step", "Hazard", "Harm", "Precautions in place", "Further precautions", "Responsible", "Risk after"], bullets: [4, 5], riskCols: [7], widths: [0.04, 0.11, 0.15, 0.12, 0.2, 0.23, 0.08, 0.07], rows: pick(r => [r[0], r[1], hazard(r), harm(r), r[5], r[7], r[8], r[11]]) };
    return { title: "Hazard and control register", headers: ["No.", "Work step", "Hazard", "Who may be harmed", "Consequences", "Existing controls", "Initial risk", "Further controls", "Owner", "Due / hold point", "Verification", "Residual risk"], bullets: [4, 5, 7], riskCols: [6, 11], rows };
  }
  const legacy = !obj.equipment_schedule;
  const rows = arr(obj.work_sequence).map((s, i) => { const o = s && typeof s === "object" ? s : { step: s }, records = String(o.verification || "").split(/;\s+/).map(x => x.trim()).filter(Boolean);
    return legacy ? [[String(i + 1)], lines(o.step), lines(o.method), lines(o.responsible_role), lines(o.resources), lines(o.prerequisites), lines(o.permits_isolations), lines(o.hazards_controls), lines(o.hold_points), records]
      : [[String(i + 1)], lines(o.step), lines(o.method), lines(o.responsible_role), lines(o.resources), lines(o.acceptance), lines(o.hold_points), records]; });
  return { title: "Work method by stage", headers: legacy ? ["No.", "Work step", "Method: what to do, in order", "Responsible", "Equipment and PPE", "Before this step", "Permits / isolations", "Hazards and controls", "Hold points", "Checks and records"] : ["No.", "Stage", "How the work is done", "Responsible", "Equipment and materials", "Stage is complete when", "Control point", "Record"], bullets: legacy ? [4, 5, 6, 7, 8, 9] : [4, 7], riskCols: [], rows };
}
// Extra tables of the detailed SIMOPS and process safety format.
export function raTables(obj, tpl) {
  if (tpl !== "RA-03") return [];
  const crit = register("risk_assessment", obj).rows.filter(r => /Intolerable|\(High\)/.test(r[6].join(" "))), sim = lines(obj.simops_interfaces), out = [];
  if (crit.length) out.push({ title: "Critical controls: check before the start and during the work", headers: ["No.", "Hazard", "Critical controls", "Owner", "How it is verified", "Checked by, date, time"], rows: crit.map(r => [r[0], r[2], r[7], r[8], r[10], [""]]), widths: [0.03, 0.23, 0.38, 0.11, 0.14, 0.11], keys: [0], bullets: [2] });
  out.push({ title: "Simultaneous operations: agree with every neighbouring team", headers: ["No.", "Rule or interface", "Nearby activity and location", "Contact person", "Agreed limit: distance, time or stop", "Agreed by, date"], rows: [...sim, ...Array(Math.max(1, 3 - sim.length)).fill("")].map((x, i) => [[String(i + 1)], lines(x), [""], [""], [""], [""]]), widths: [0.03, 0.31, 0.2, 0.13, 0.2, 0.13], keys: [0] });
  return out;
}
// Tables that come before the work method: values to enter, equipment and materials.
export function methodTables(obj) {
  const out = [], data = lines(obj.job_data), eq = arr(obj.equipment_schedule).filter(x => x && typeof x === "object"), mt = arr(obj.materials).filter(x => x && typeof x === "object");
  if (data.length) { const split = t => { const k = t.indexOf(": "); return k > 0 && k < 60 ? [t.slice(0, k), t.slice(k + 2)] : [t, ""]; }, rows = []; for (let i = 0; i < data.length; i += 2) rows.push([...split(data[i]), ...(data[i + 1] ? split(data[i + 1]) : ["", ""])].map(x => [x])); out.push({ title: data.some(x => !/: \S/.test(x)) ? "Job data: complete the empty values before issue" : "Job data", headers: ["Item", "Value", "Item", "Value"], rows, widths: [0.24, 0.26, 0.24, 0.26], keys: [0, 2] }); }
  if (eq.length) out.push({ title: "Plant, equipment and tools", headers: ["No.", "Item", "What it is used for", "Requirement and standard", "Check before use", "Stages"], rows: eq.map((e, i) => [[String(i + 1)], lines(e.item), lines(e.used_for), lines(e.requirement), lines(e.pre_use_check), lines(e.used_in_steps)]), keys: [1] });
  if (mt.length) out.push({ title: "Materials", headers: ["No.", "Material", "Requirement"], rows: mt.map((e, i) => [[String(i + 1)], lines(e.item), lines(e.requirement)]), widths: [0.03, 0.37, 0.6], keys: [1] });
  const tq = arr(obj.technical_requirements).filter(x => x && typeof x === "object");
  if (tq.length) out.push({ title: "Technical requirements and tolerances", headers: ["No.", "Parameter", "Requirement (the approved project specification takes priority)", "Source"], rows: tq.map((e, i) => [[String(i + 1)], lines(e.parameter), lines(e.requirement), lines(e.source)]), widths: [0.03, 0.22, 0.5, 0.25], keys: [1] });
  const itp = arr(obj.inspection_test_plan).filter(x => x && typeof x === "object"), rm = arr(obj.responsibility_matrix).filter(x => x && typeof x === "object");
  if (rm.length) out.push({ title: "Responsibility matrix", headers: ["No.", "Stage", "Carries out", "Checks", "Releases", "Receives the record"], rows: rm.map((e, i) => [[String(i + 1)], lines(e.stage), lines(e.carries_out), lines(e.checks), lines(e.releases), lines(e.receives_record)]), widths: [0.03, 0.27, 0.18, 0.2, 0.17, 0.15], keys: [1] });
  if (itp.length) out.push({ title: "Inspection and test plan (H hold, W witness, S surveillance, R review of records; client points are proposals to agree)", headers: ["No.", "Stage", "Inspections and tests", "Acceptance criteria", "Reference", "Record", "Contractor", "Client"], rows: itp.map((e, i) => [[String(i + 1)], lines(e.stage), lines(e.inspections), lines(e.criteria), lines(e.reference), lines(e.record), lines(e.contractor_point), lines(e.client_point)]), widths: [0.03, 0.13, 0.27, 0.25, 0.13, 0.11, 0.045, 0.035], keys: [1, 6, 7], bullets: [2, 3] });
  const pr = programmeRows(obj.programme);
  if (pr.length) out.push({ title: "Stages and programme", flow: true, headers: ["No.", "Stage", "Responsible", "Starts after", "Duration, days", "Start", "Finish"], rows: pr, widths: [0.03, 0.31, 0.2, 0.16, 0.1, 0.1, 0.1], keys: [1] });
  return out;
}
// Start and finish follow from the first start date and the durations; a start date typed for a stage wins.
export function programmeRows(list) {
  const iso = t => /^\d{4}-\d{2}-\d{2}$/.test(t) ? new Date(t + "T00:00:00Z") : null, fmt = d => d.toISOString().slice(0, 10), plus = (d, n) => new Date(+d + n * 864e5);
  let next = null;
  return arr(list).filter(x => x && typeof x === "object").map((x, i) => {
    const typed = String(x.planned_start || "").trim(), days = parseFloat(String(x.duration_days || "").replace(",", ".")), start = iso(typed) || (typed ? null : next), finish = start && days > 0 ? plus(start, Math.ceil(days) - 1) : null;
    next = finish ? plus(finish, 1) : null;
    return [[String(i + 1)], lines(x.stage), lines(x.responsible_role), lines(x.depends_on), lines(x.duration_days), start ? [fmt(start)] : lines(typed), finish ? [fmt(finish)] : [""]];
  });
}
const pointCode = v => { const t = lines(v).join(" "); return /no formal hold/i.test(t) ? "S" : /\bhold\b/i.test(t) ? "H" : /witness/i.test(t) ? "W" : "S"; };
export const flowStages = obj => arr(obj.work_sequence).map(s => ({ name: String((s && s.step) || s || ""), point: pointCode(s && s.hold_points) }));
const FLOW_FILL = { H: "F9D3A8", W: "FBEFA8", S: "E8EEF5" }, FLOW_NOTE = "Orange: hold point. Yellow: witness point. The next stage starts when the stage before it is accepted.";
const SKETCH = "Site drawing, sketch or photos: work area, access, plant positions, storage, closed area.";
const flowRows = list => { const per = list.length <= 7 ? list.length : Math.ceil(list.length / 2), out = []; for (let i = 0; i < list.length; i += per) out.push(list.slice(i, i + per).map((x, k) => ({ ...x, no: i + k + 1 }))); return { per, rows: out }; };
// One to two page version for the crew (MS-02).
export function fieldParts(obj, intake) {
  const names = (list, k = "item") => arr(list).map(x => String(x && typeof x === "object" ? x[k] : x).trim()).filter(Boolean).join("; "), first = v => lines(v).join("; ");
  const facts = [["How the work is done", first(obj.activity_summary)], ["Crew", arr(obj.responsibilities).filter(x => !/^Crew size/.test(x)).map(x => String(x).split(": ")[0]).join("; ")], ["Equipment", names(obj.equipment_schedule)], ["Materials", names(obj.materials)], ["Limits to keep", arr(obj.technical_requirements).slice(0, 5).map(x => x.parameter + ": " + x.requirement).join("\n")], ["Permits", first(obj.permits_isolations)], ["Emergency", first(obj.emergency)], ["Risk assessment", lines(obj.risk_assessment_reference)[0] || ""]].filter(([, v]) => v);
  const data = lines(obj.job_data).map(t => { const k = t.indexOf(": "); return k > 0 ? [t.slice(0, k), t.slice(k + 2)] : [t, ""]; }), pairs = []; for (let i = 0; i < data.length; i += 2) pairs.push([...data[i], ...(data[i + 1] || ["", ""])]);
  const steps = arr(obj.work_sequence).filter(x => x && typeof x === "object").map((s, i) => { const c = pointCode(s.hold_points), who = (/(?:released[^.;]* by (?:the )?|POINT: )([A-Z][^.;:,]{2,50}?)(?= is invited|$|[.;:,])/.exec(lines(s.hold_points).join(" ")) || [])[1]; return [[String(i + 1)], lines(s.step), lines(s.method), lines(s.responsible_role), lines(s.acceptance), [c === "H" ? "HOLD" + (who ? ": " + who : "") : c === "W" ? "WITNESS" + (who ? ": " + who : "") : "Supervisor"], [""]]; });
  return { details: detailPairs("method_statement", obj, intake).filter(([k]) => !["Permits", "Status"].includes(k)), facts, pairs, steps, stepHeads: ["No.", "Stage", "What to do", "Who", "Complete when", "Control point", "Done"], stepWidths: [0.04, 0.12, 0.38, 0.115, 0.145, 0.135, 0.065] };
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
export function buildDocx(lib, { type, obj, intake, accent = "1F4E79", font = "Arial", images = [] }) {
  const { Document, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell, WidthType, TableLayoutType, PageOrientation, Footer, PageNumber, AlignmentType, LevelFormat, ImageRun } = lib;
  const tpl = raFormat(type, intake), small = compactRa(tpl), field = type === "method_statement" && obj.method_format === "MS-02", TOTAL = field ? 10700 : small ? 15600 : 22400, border = { style: "single", size: 4, color: "AAB7C4" }, borders = { top: border, bottom: border, left: border, right: border, insideHorizontal: border, insideVertical: border };
  const para = (t, o = {}) => new Paragraph({ spacing: { before: 20, after: 20 }, keepNext: !!o.keepNext, ...(o.bullet ? { numbering: { reference: "dot", level: 0 } } : o.hang ? { indent: { left: 300, hanging: 300 } } : {}), children: [new TextRun({ text: String(t), size: o.size || 16, bold: !!o.bold, color: o.color, font })] });
  const body = (ls, bullets, o = {}) => (ls.length ? ls : [""]).map(t => /^[-•]\s+/.test(t) ? para(t.replace(/^[-•]\s+/, ""), { ...o, bullet: true }) : /^\d{1,2}[.)]\s+/.test(t) ? para(t, { ...o, hang: true }) : isLabel(t) ? para(t, { ...o, bold: true }) : para(t, { ...o, bullet: bullets && ls.length > 1 }));
  const cell = (children, width, o = {}) => new TableCell({ children, width: { size: width, type: WidthType.DXA }, margins: { top: 50, bottom: 50, left: 80, right: 80 }, verticalAlign: o.header ? "center" : "top", ...(o.fill ? { shading: { fill: o.fill, type: "clear", color: "auto" } } : {}) });
  const table = (widths, rows) => new Table({ width: { size: widths.reduce((a, b) => a + b, 0), type: WidthType.DXA }, columnWidths: widths, layout: TableLayoutType.FIXED, borders, rows });
  const head = (hs, widths) => new TableRow({ tableHeader: true, cantSplit: true, children: hs.map((h, i) => cell([para(h, { bold: true, color: "FFFFFF", keepNext: true })], widths[i], { fill: accent, header: true })) });
  const h2 = t => new Paragraph({ text: t, heading: HeadingLevel.HEADING_2 });
  const kids = [new Paragraph({ text: obj.title || "QHSE Document", heading: HeadingLevel.TITLE })];
  const pics = () => { const box = field ? 330 : 700, max = field ? 200 : 380; return images.length ? images.map(p => { const k = Math.min(box / p.w, max / p.h, 1.5); return new Paragraph({ spacing: { before: 60, after: 60 }, children: [new ImageRun({ type: "jpg", data: p.bytes, transformation: { width: Math.round(p.w * k), height: Math.round(p.h * k) } })] }); }) : [new Table({ width: { size: TOTAL, type: WidthType.DXA }, columnWidths: [TOTAL], layout: TableLayoutType.FIXED, borders, rows: [new TableRow({ cantSplit: true, height: { value: 3000, rule: "atLeast" }, children: [cell([para(SKETCH, { color: "666666" })], TOTAL)] })] })]; };
  const flow = () => { const f = flowRows(flowStages(obj)), aw = 460, sw0 = Math.floor((TOTAL - aw * (f.per - 1)) / f.per), none = { style: "none", size: 0, color: "FFFFFF" }, no = { top: none, bottom: none, left: none, right: none };
    return f.rows.flatMap(row => { const ws = [], cs = []; for (let i = 0; i < f.per; i++) { const x = row[i]; if (i) { ws.push(aw); cs.push(new TableCell({ width: { size: aw, type: WidthType.DXA }, borders: no, verticalAlign: "center", children: [new Paragraph({ alignment: AlignmentType.CENTER, children: x ? [new TextRun({ text: "\u2192", bold: true, size: 24, color: accent, font })] : [] })] })); } ws.push(sw0); cs.push(x ? new TableCell({ width: { size: sw0, type: WidthType.DXA }, verticalAlign: "center", borders: { top: border, bottom: border, left: border, right: border }, shading: { fill: FLOW_FILL[x.point], type: "clear", color: "auto" }, margins: { top: 90, bottom: 90, left: 90, right: 90 }, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: x.no + ". " + x.name, bold: true, size: 16, font })] })] }) : new TableCell({ width: { size: sw0, type: WidthType.DXA }, borders: no, children: [new Paragraph({})] })); }
      return [new Table({ width: { size: ws.reduce((a, b) => a + b, 0), type: WidthType.DXA }, columnWidths: ws, layout: TableLayoutType.FIXED, borders: { ...no, insideHorizontal: none, insideVertical: none }, rows: [new TableRow({ cantSplit: true, children: cs })] }), para("", { size: 8, keepNext: true })]; }).concat([para(FLOW_NOTE, { color: "666666", keepNext: true })]); };
  if (field) {
    const fp = fieldParts(obj, intake), dw = [1900, 3450, 1900, 3450], label = (t, w) => cell([para(t, { bold: true })], w, { fill: "E8EEF5" }), four = rows => table(dw, rows.map(r => new TableRow({ cantSplit: true, children: r.map((v, i) => i % 2 ? cell([para(v)], dw[i]) : label(v, dw[i])) }))), dr = [];
    for (let i = 0; i < fp.details.length; i += 2) dr.push([...fp.details[i], ...(fp.details[i + 1] || ["", ""])]);
    const w = fp.stepWidths.map(x => Math.round(x * TOTAL)), kw = [1900, TOTAL - 1900], sw = [2900, 2600, 2200, 1900, 1100], bw = [3000, 2350, 3000, 2350];
    kids.push(four(dr), h2("1. The work"), table(kw, fp.facts.map(([k, v]) => new TableRow({ cantSplit: true, children: [label(k, kw[0]), cell(body(lines(v), false), kw[1])] }))));
    if (fp.pairs.length) kids.push(h2("2. Values for this job"), four(fp.pairs));
    kids.push(h2("3. Work steps"), table(w, [head(fp.stepHeads, w), ...fp.steps.map(r => new TableRow({ cantSplit: true, children: r.map((v, i) => cell(body(v, false, i < 2 ? { bold: true } : {}), w[i], i === 5 && /^(HOLD|WITNESS)/.test(v[0]) ? { fill: FLOW_FILL[v[0][0]] } : {})) }))]));
    if (images.length) kids.push(h2("Site drawing and photos"), ...pics());
    const line = (r, ws, h) => new TableRow({ cantSplit: true, height: { value: h, rule: "atLeast" }, children: r.map((v, i) => cell([para(v, { bold: i === 0, keepNext: true })], ws[i])) });
    kids.push(h2("4. Sign-off and crew briefing"), table(sw, [head(["", "Name", "Position", "Signature", "Date"], sw), ...signRows.map(r => line(r, sw, 360))]), para("", { size: 8, keepNext: true }), table(bw, [head(["Crew member", "Signature", "Crew member", "Signature"], bw), ...Array.from({ length: 4 }, () => line(["", "", "", ""], bw, 340))]));
  } else {
  const dp = detailPairs(type, obj, intake), dw = small ? [2300, 5500, 2300, 5500] : [3000, 8200, 3000, 8200], dr = [];
  for (let i = 0; i < dp.length; i += 2) dr.push(new TableRow({ cantSplit: true, children: [dp[i], dp[i + 1]].flatMap(([k, v], j) => [cell([para(k, { bold: true })], dw[j * 2], { fill: "E8EEF5" }), cell([para(v, /^DRAFT/.test(v) ? { bold: true, color: "9B2C2C" } : {})], dw[j * 2 + 1])]) }));
  kids.push(table(dw, dr), h2(type === "risk_assessment" ? "1. Activity and basis of the assessment" : "1. Scope, method and organisation"));
  const kw = [small ? 2300 : 3600, TOTAL - (small ? 2300 : 3600)];
  kids.push(table(kw, basisRows(type, obj, tpl).map(([k, v]) => new TableRow({ children: [cell([para(k, { bold: true })], kw[0], { fill: "E8EEF5" }), cell(body(v, true), kw[1])] }))));
  const reg = register(type, obj, tpl), rw = reg.widths ? reg.widths.map(x => Math.round(x * TOTAL)) : columnWidths(reg.headers, reg.rows, TOTAL, 92);
  let no = 2;
  for (const t of type === "method_statement" ? methodTables(obj) : raTables(obj, tpl)) { const w = t.widths ? t.widths.map(x => Math.round(x * TOTAL)) : columnWidths(t.headers, t.rows, TOTAL, 92); kids.push(h2(no++ + ". " + t.title), ...(t.flow ? flow() : []), table(w, [head(t.headers, w), ...t.rows.map(r => new TableRow({ cantSplit: true, children: r.map((v, i) => cell(body(v, (t.bullets || []).includes(i), t.keys.includes(i) ? { bold: true } : {}), w[i])) }))])); if (t.flow) kids.push(h2(no++ + ". Site drawing and photos"), ...pics()); }
  kids.push(h2(no++ + ". " + reg.title), table(rw, [head(reg.headers, rw), ...reg.rows.map(r => new TableRow({ cantSplit: type === "risk_assessment", children: r.map((v, i) => cell(body(v, reg.bullets.includes(i), i < 2 ? { bold: true } : {}), rw[i], { fill: reg.riskCols.includes(i) ? riskFill(v.join(" ")) : undefined })) }))]));
  const sw = small ? [4500, 3100, 3100, 2900, 2000] : [6400, 4400, 4400, 4200, 3000];
  const blank = r => new TableRow({ cantSplit: true, height: { value: 480, rule: "atLeast" }, children: r.map((v, i) => cell([para(v, { bold: i === 0, keepNext: true })], sw[i])) });
  kids.push(h2(no++ + ". Sign-off"), table(sw, [head(["", "Name", "Position", "Signature", "Date"], sw), ...signRows.map(blank)]));
  if (type === "method_statement" || tpl === "RA-02") kids.push(h2(no++ + ". Crew briefing record"), para("Signed by each crew member after the briefing and before the work starts.", { keepNext: true }), table(sw, [head(["Name", "Role", "Company", "Signature", "Date"], sw), ...Array.from({ length: 6 }, () => blank(["", "", "", "", ""]))]));
  }
  const hd = (size, before, after) => ({ run: { font, size, bold: true, color: accent }, paragraph: { spacing: { before, after }, keepNext: true } });
  return new Document({
    creator: "QHSE Expert AI", title: obj.title || "QHSE Document",
    styles: { default: { document: { run: { font, size: 16 } }, title: field ? hd(26, 0, 80) : hd(34, 0, 140), heading1: hd(26, 240, 100), heading2: field ? hd(19, 120, 50) : hd(22, 260, 100) } },
    numbering: { config: [{ reference: "dot", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 200, hanging: 200 } } } }] }] },
    sections: [{ properties: { page: field ? { size: { width: 11906, height: 16838 }, margin: { top: 600, right: 600, bottom: 650, left: 600, footer: 300 } } : small ? { size: { width: 11906, height: 16838, orientation: PageOrientation.LANDSCAPE }, margin: { top: 620, right: 619, bottom: 620, left: 619, footer: 300 } } : { size: { width: 16838, height: 23811, orientation: PageOrientation.LANDSCAPE }, margin: { top: 700, right: 700, bottom: 700, left: 700, footer: 350 } } },
      footers: { default: new Footer({ children: [new Paragraph({ children: [new TextRun({ text: DRAFT_NOTE + "   Page ", size: 14, color: "666666", font }), new TextRun({ children: [PageNumber.CURRENT, " of ", PageNumber.TOTAL_PAGES], size: 14, color: "666666", font })] })] }) }, children: kids }]
  });
}
// The built-in PDF fonts only cover Western characters; replace the symbols they lack.
const pdfText = t => String(t).replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, "-").replace(/≥/g, ">=").replace(/≤/g, "<=").replace(/…/g, "...").replace(/[→›]/g, ">").replace(/₂/g, "2");
export function buildPdf(jsPDF, autoTable, { type, obj, intake, accent = "1F4E79", images = [] }) {
  const field = type === "method_statement" && obj.method_format === "MS-02", tpl = raFormat(type, intake), small = compactRa(tpl), pdf = new jsPDF(field ? { unit: "mm", format: "a4", orientation: "portrait" } : small ? { unit: "mm", format: "a4", orientation: "landscape" } : { unit: "mm", format: "a3", orientation: "landscape" }), M = 10, W = pdf.internal.pageSize.getWidth() - M * 2, H = pdf.internal.pageSize.getHeight();
  const hex = h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)), rgb = hex(accent), soft = [232, 238, 245];
  let y = 16;
  pdf.setFont("helvetica", "bold"); pdf.setFontSize(16); pdf.setTextColor(...rgb);
  const tl = pdf.splitTextToSize(pdfText(obj.title || "QHSE Document"), W); pdf.text(tl, M, y); y += tl.length * 6.5;
  const join = (ls, b) => ls.map(t => pdfText(/^[-•]\s+/.test(t) ? "\u2022 " + t.replace(/^[-•]\s+/, "") : b && ls.length > 1 && !/^\d{1,2}[.)]\s/.test(t) && !isLabel(t) ? "\u2022 " + t : t)).join("\n");
  const base = { theme: "grid", margin: { left: M, right: M, top: 12, bottom: 14 }, styles: { font: "helvetica", fontSize: 7.5, cellPadding: 1.4, overflow: "linebreak", valign: "top", textColor: [30, 40, 48], lineColor: [170, 183, 196], lineWidth: 0.1 }, headStyles: { fillColor: rgb, textColor: [255, 255, 255], fontStyle: "bold" } };
  const add = o => { autoTable(pdf, { ...base, ...o, startY: y }); y = pdf.lastAutoTable.finalY + 8; };
  const h = t => { if (y > H - 48) { pdf.addPage(); y = 16; } pdf.setFont("helvetica", "bold"); pdf.setFontSize(11); pdf.setTextColor(...rgb); pdf.text(t, M, y); y += 3; };
  const key = w => ({ fontStyle: "bold", fillColor: soft, cellWidth: w });
  const pics = () => { if (!images.length) { if (y > H - 75) { pdf.addPage(); y = 16; } pdf.setDrawColor(170, 183, 196); pdf.rect(M, y, W, 55); pdf.setFont("helvetica", "normal"); pdf.setFontSize(7.5); pdf.setTextColor(110); pdf.text(SKETCH, M + 2, y + 5); y += 63; return; } for (const p of images) { const k = Math.min((field ? 90 : 190) / p.w, (field ? 55 : 105) / p.h), w = p.w * k, hh = p.h * k; if (y + hh > H - 16) { pdf.addPage(); y = 16; } pdf.addImage(p.dataUrl, "JPEG", M, y, w, hh); y += hh + 5; } y += 4; };
  const flow = () => { const f = flowRows(flowStages(obj)), gap = 7, bw = (W - gap * (f.per - 1)) / f.per; pdf.setFont("helvetica", "bold"); pdf.setFontSize(8);
    for (const row of f.rows) { const tx = row.map(x => pdf.splitTextToSize(pdfText(x.no + ". " + x.name), bw - 4)), bh = Math.max(...tx.map(t => t.length)) * 3.6 + 5; row.forEach((x, i) => { const bx = M + i * (bw + gap); pdf.setFillColor(...hex(FLOW_FILL[x.point])); pdf.setDrawColor(170, 183, 196); pdf.rect(bx, y, bw, bh, "FD"); pdf.setTextColor(30, 40, 48); pdf.text(tx[i], bx + bw / 2, y + bh / 2 - (tx[i].length - 1) * 1.8 + 1.2, { align: "center" }); if (i) { const cy = y + bh / 2; pdf.setDrawColor(...rgb); pdf.setFillColor(...rgb); pdf.line(bx - gap + 1, cy, bx - 2.5, cy); pdf.triangle(bx - 2.8, cy - 1.3, bx - 2.8, cy + 1.3, bx - 0.6, cy, "F"); } }); y += bh + 3; }
    pdf.setFont("helvetica", "normal"); pdf.setFontSize(7); pdf.setTextColor(110); pdf.text(FLOW_NOTE, M, y + 1); y += 4; };
  if (field) {
    const fp = fieldParts(obj, intake), dr = [], st = { ...base.styles, cellPadding: 1.1 }, cs4 = { 0: key(32), 1: { cellWidth: W / 2 - 32 }, 2: key(32), 3: { cellWidth: W / 2 - 32 } }, table = o => { add({ styles: st, ...o }); y -= 3; };
    for (let i = 0; i < fp.details.length; i += 2) dr.push([...fp.details[i], ...(fp.details[i + 1] || ["", ""])].map(pdfText));
    table({ body: dr, columnStyles: cs4 }); h("1. The work"); table({ body: fp.facts.map(r => r.map(pdfText)), columnStyles: { 0: key(32), 1: { cellWidth: W - 32 } } });
    if (fp.pairs.length) { h("2. Values for this job"); table({ body: fp.pairs.map(r => r.map(pdfText)), columnStyles: cs4 }); }
    h("3. Work steps"); table({ head: [fp.stepHeads], body: fp.steps.map(r => r.map(v => join(v, false))), rowPageBreak: "avoid", columnStyles: Object.fromEntries(fp.stepWidths.map((x, i) => [i, { cellWidth: x * W, ...(i < 2 ? { fontStyle: "bold" } : {}) }])), didParseCell: d => { if (d.section === "body" && d.column.index === 5 && /^(HOLD|WITNESS)/.test(d.cell.raw)) d.cell.styles.fillColor = hex(FLOW_FILL[d.cell.raw[0]]); } });
    if (images.length) { h("Site drawing and photos"); pics(); }
    if (y > H - 78) { pdf.addPage(); y = 16; } h("4. Sign-off and crew briefing"); table({ head: [["", "Name", "Position", "Signature", "Date"]], body: signRows, styles: { ...st, minCellHeight: 7 }, columnStyles: Object.fromEntries([0.28, 0.24, 0.2, 0.18, 0.1].map((x, i) => [i, { cellWidth: x * W }])) }); table({ head: [["Crew member", "Signature", "Crew member", "Signature"]], body: Array.from({ length: 4 }, () => ["", "", "", ""]), styles: { ...st, minCellHeight: 7 } });
  } else {
  const dp = detailPairs(type, obj, intake), dr = []; for (let i = 0; i < dp.length; i += 2) dr.push([...dp[i], ...dp[i + 1]].map(pdfText));
  add({ body: dr, columnStyles: { 0: key(small ? 34 : 42), 1: { cellWidth: W / 2 - (small ? 34 : 42) }, 2: key(small ? 34 : 42), 3: { cellWidth: W / 2 - (small ? 34 : 42) } } });
  h(type === "risk_assessment" ? "1. Activity and basis of the assessment" : "1. Scope, method and organisation");
  add({ body: basisRows(type, obj, tpl).map(([k, v]) => [k, join(v, true)]), columnStyles: { 0: key(small ? 34 : 48), 1: { cellWidth: W - (small ? 34 : 48) } } });
  const reg = register(type, obj, tpl), w = reg.widths ? reg.widths.map(x => x * W) : columnWidths(reg.headers, reg.rows, W * 100, 150).map(x => x / 100);
  let no = 2;
  for (const t of type === "method_statement" ? methodTables(obj) : raTables(obj, tpl)) { const cw = t.widths ? t.widths.map(x => x * W) : columnWidths(t.headers, t.rows, W * 100, 150).map(x => x / 100); h(no++ + ". " + t.title); if (t.flow) { y += 1; flow(); } add({ head: [t.headers], body: t.rows.map(r => r.map((v, i) => join(v, (t.bullets || []).includes(i)))), rowPageBreak: "avoid", columnStyles: Object.fromEntries(cw.map((x, i) => [i, { cellWidth: x, ...(t.keys.includes(i) ? { fontStyle: "bold" } : {}) }])) }); if (t.flow) { h(no++ + ". Site drawing and photos"); pics(); } }
  h(no++ + ". " + reg.title);
  add({ head: [reg.headers], body: reg.rows.map(r => r.map((v, i) => join(v, reg.bullets.includes(i)))), styles: { ...base.styles, fontSize: 7 }, columnStyles: Object.fromEntries(w.map((x, i) => [i, { cellWidth: x, ...(i < 2 ? { fontStyle: "bold" } : {}) }])), rowPageBreak: type === "risk_assessment" ? "avoid" : "auto", showHead: "everyPage",
    didParseCell: d => { if (d.section === "body" && reg.riskCols.includes(d.column.index)) { const f = riskFill(String(d.cell.raw)); if (f) d.cell.styles.fillColor = hex(f); } } });
  const sign = (head, rows) => { if (y > H - 60) { pdf.addPage(); y = 16; } add({ head: [head], body: rows, styles: { ...base.styles, minCellHeight: 9 }, columnStyles: Object.fromEntries([0.28, 0.2, 0.2, 0.19, 0.13].map((x, i) => [i, { cellWidth: x * W }])) }); };
  if (y > H - 68) { pdf.addPage(); y = 16; } h(no++ + ". Sign-off"); sign(["", "Name", "Position", "Signature", "Date"], signRows);
  if (type === "method_statement" || tpl === "RA-02") { if (y > H - 85) { pdf.addPage(); y = 16; } h(no++ + ". Crew briefing record"); sign(["Name", "Role", "Company", "Signature", "Date"], Array.from({ length: 6 }, () => ["", "", "", "", ""])); }
  }
  const n = pdf.getNumberOfPages(); for (let i = 1; i <= n; i++) { pdf.setPage(i); pdf.setFont("helvetica", "normal"); pdf.setFontSize(6.5); pdf.setTextColor(100); pdf.text(pdf.splitTextToSize(pdfText(DRAFT_NOTE), W - 22), M, H - 7); pdf.text("Page " + i + " of " + n, M + W, H - 6, { align: "right" }); }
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
