// Document Control Register engine: builds and finalises registers from the encrypted deliverables library (no model call).
import { DC_LIBRARY_ENC } from "./dc-library-data.js";
import { TENDER, summarise, planDates, validDate } from "../../../ai/app/dc-core.js";
let cache = null;
const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
export async function getDcLibrary(env) {
  if (cache) return cache;
  if (!env.AI_DC_KEY_V2) return null;
  try {
    const raw = b64(DC_LIBRARY_ENC), key = await crypto.subtle.importKey("raw", b64(env.AI_DC_KEY_V2), "AES-GCM", false, ["decrypt"]);
    cache = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: raw.slice(0, 12) }, key, raw.slice(12))));
    return cache;
  } catch (e) { console.error("dc data decrypt failed", String(e).slice(0, 200)); return null; }
}
const str = v => typeof v === "string" ? v.trim() : "";
const list = v => str(v).split(/\s*;\s*|\n+/).map(x => x.trim()).filter(Boolean);
const norm = s => String(s || "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const own = v => str(v).length >= 3 && !/^standard\b/i.test(str(v));
export const DC_DEFAULTS = {
  project: {
    numbering: "[PROJECT]-[ORIGINATOR]-[DISCIPLINE]-[TYPE]-[0001]",
    revision: "Letters A, B, C for issues before approval; numbers 0, 1, 2 from the first approved issue; Z for as built",
    statuses: ["IDC - internal discipline check", "IFR - issued for review", "IFA - issued for approval", "IFC / IFU - issued for construction or use", "IFI - issued for information", "AFB - as built", "SUP / VOID - superseded or cancelled", "Client return code 1 - accepted, work may proceed", "Client return code 2 - accepted with comments, revise and resubmit, work may proceed only as stated", "Client return code 3 - not accepted, revise and resubmit, work may not proceed", "Client return code 4 - for information, no review"]
  },
  company: {
    numbering: "[ORIGINATOR]-[TYPE]-[DISCIPLINE]-[001]",
    revision: "Numbers: 00 for the first effective issue, then 01, 02, 03; drafts are marked D1, D2",
    statuses: ["Draft - in preparation, not for use", "In review - with the checker or approver", "Effective - approved and in use", "Under revision - current copy stays valid until replaced", "Obsolete - withdrawn, archive copy only"]
  }
};
export const STAGES = { K: "Contract kick-off", M: "Before mobilisation", E: "Detailed design stage", P: "Before purchase or delivery", B: "Before the related activity starts", W: "Progressively during the work", R: "Monthly", T: "Before testing or start-up", H: "At handover or close-out", S: "Before the system goes live", A: "Yearly" };
const CLASS = { A: "A - approval", R: "R - review", I: "I - information", N: "Internal" };
// originator, checker, approver, distribution
const ROLES = {
  PM: ["Project Controls Engineer", "Project Manager", "Project Director", "Client PM; project team"], DC: ["Document Controller", "Quality Manager", "Project Manager", "Client document control; all disciplines"],
  HS: ["HSE Engineer", "HSE Manager", "Project Manager", "Client HSE; site supervision; subcontractors"], EV: ["Environmental Engineer", "HSE Manager", "Project Manager", "Client HSE; site supervision; waste contractor"],
  QA: ["QC Engineer", "Quality Manager", "Project Manager", "Client QA/QC; site QC; inspection body"], PU: ["Buyer", "Procurement Manager", "Project Manager", "Project controls; warehouse; discipline leads"],
  EN: ["Design Engineer", "Lead Engineer", "Engineering Manager", "Client engineering; all disciplines"], CV: ["Civil Engineer", "Lead Civil Engineer", "Engineering Manager", "Client engineering; civil site team; survey"],
  ST: ["Structural Engineer", "Lead Structural Engineer", "Engineering Manager", "Client engineering; fabrication; erection team"], AR: ["Architect", "Lead Architect", "Design Manager", "Client design team; finishing trades"],
  PS: ["Process Engineer", "Lead Process Engineer", "Engineering Manager", "Client process and operations; piping; instruments"], PI: ["Piping Engineer", "Lead Piping Engineer", "Engineering Manager", "Client engineering; piping site team; QC"],
  ME: ["Mechanical Engineer", "Lead Mechanical Engineer", "Engineering Manager", "Client engineering; mechanical site team; supplier"], EL: ["Electrical Engineer", "Lead Electrical Engineer", "Engineering Manager", "Client electrical; electrical site team"],
  IN: ["Instrument Engineer", "Lead Instrument Engineer", "Engineering Manager", "Client control and automation; commissioning"], FS: ["Fire Protection Engineer", "Lead Fire Engineer", "Engineering Manager", "Client HSE; fire authority; installer"],
  HV: ["HVAC Engineer", "Lead MEP Engineer", "Engineering Manager", "Client engineering; MEP site team"], CN: ["Construction Engineer", "Construction Manager", "Project Manager", "Client site team; foremen; HSE; QC"],
  CO: ["Commissioning Engineer", "Commissioning Manager", "Project Manager", "Client operations; discipline leads"], OP: ["Operations Engineer", "Operations Manager", "Project Manager", "Client operations; shift teams"],
  HR: ["HR Officer", "HR Manager", "Project Manager", "Project management; HSE"], IT: ["Business Analyst", "Solution Lead", "Project Manager", "Client product owner; test team"]
};
const C_ROLES = {
  MS: ["Management System Officer", "QHSE Manager", "Managing Director", "All departments"], QM: ["Process Owner", "Quality Manager", "Managing Director", "Process teams"], HS: ["HSE Officer", "HSE Manager", "Managing Director", "All employees; contractors"],
  EV: ["Environmental Officer", "HSE Manager", "Managing Director", "Departments with aspects; facilities"], LB: ["Technical Officer", "Technical Manager", "Quality Manager", "Technical personnel"], FD: ["Food Safety Officer", "Food Safety Team Leader", "Managing Director", "Production; warehouse; purchasing"],
  IT: ["Information Security Officer", "IT Manager", "Managing Director", "All users; IT team"], BC: ["Continuity Coordinator", "Department Heads", "Managing Director", "Crisis team; departments"], TR: ["Training Coordinator", "Training Manager", "Managing Director", "Trainers; administration"],
  QA: ["Welding or QC Engineer", "Quality Manager", "Managing Director", "Production; QC team"], OP: ["Operations Supervisor", "Operations Manager", "Managing Director", "Operations teams"]
};
// Role and distribution by subject, so rows of one discipline do not all carry the same names. First match wins.
const SUBJECT = [
  [/medical (evacuation|certificate|file)|first aid|health surveillance/, "Site Nurse or Occupational Physician", "HR and medical provider; personal data confidential"],
  [/(?<!clinical )incident|accident|near miss/, "HSE Investigator", "Management; {client}HSE committee; departments concerned"],
  [/permit to work|isolation|bypass|override/, "Permit Coordinator", "Permit issuers and receivers; control room; supervisors"],
  [/lift(ing)? (plan|gear|operation)|heavy lift|crane (load|check)|overhead crane|rigg|critical lifts/, "Appointed Person for Lifting", "Lifting crew; site supervision; HSE"],
  [/emergency|evacuation|rescue plan|crisis|fire drill/, "Emergency Response Coordinator", "Everyone on site; emergency team; local emergency services"],
  [/training|competence|induction|qualification matrix/, "Training Coordinator", "HR; supervisors; persons concerned"],
  [/hazardous substance|chemical (register|storage|dosing)|safety data/, "Chemical Safety Officer", "Users of the substances; store; first aiders"],
  [/\b(noise|dust|silica|exposure|legionella)\b/, "Occupational Hygienist", "HSE; supervisors of exposed groups"],
  [/\b(traffic management|traffic flow|journey|drivers?|vehicle)\b/, "Transport Coordinator", "Drivers; gate security; site supervision"],
  [/asbestos/, "Licensed Asbestos Surveyor", "HSE; demolition or work crew; authority"],
  [/waste (management|transfer|recycling)|drilling fluids|recycling/, "Waste Coordinator", "Site supervision; licensed waste carrier"],
  [/ndt|radiograph|ultrasonic/, "NDT Coordinator", "Welding engineer; {client}inspection body"],
  [/weld|wps|heat treatment/, "Welding Engineer", "Welding foremen; QC inspectors; inspection body"],
  [/\bcoating\b|surface preparation/, "Coating Inspector", "Coating crew; QC; paint supplier"],
  [/calibration (register|records|programme|procedure|coordinator|certificates)/, "Calibration Coordinator", "Users of the equipment; QC"],
  [/concrete (mix|pour)|soil test|compaction|asphalt|reinforcement mill/, "Materials Engineer", "Civil site team; laboratory; QC"],
  [/audit/, "Lead Auditor", "Audited departments; management"],
  [/dimensional|topographic|hydrographic|laser scan|as-built survey|settlement survey|seabed survey/, "Survey Engineer", "Discipline engineers; site team"],
  [/baseline project schedule|shutdown schedule|preliminary schedule|look-ahead|expediting|long lead|phasing/, "Planning Engineer", "Project management; discipline leads; {client}planning"],
  [/risk and opportunity|design risk register/, "Risk Coordinator", "Project management; action owners"],
  [/change order|variation|contract review|claims|bid bond|commercial|subcontractor management|prequalification/, "Contracts Engineer", "Project management; finance; procurement"],
  [/organi[sz]ation|personnel|welfare|working time|job description/, "HR Officer", "Project management; department heads"],
  [/supplier inspection|supplier evaluation|approved supplier/, "Supplier Quality Engineer", "Procurement; receiving inspection; QC"],
  [/preservation|\bstock\b|spare parts/, "Warehouse Supervisor", "Store; maintenance; procurement"],
  [/scaffold/, "Scaffold Supervisor", "Scaffold users; site supervision; HSE"],
  [/temporary works|falsework|formwork/, "Temporary Works Coordinator", "Designer; site supervision; checker"],
  [/minutes|correspondence register|meeting register/, "Project Secretary", "Participants; action owners"],
  [/\bcustomer|complaint|satisfaction/, "Customer Service Officer", "Sales; process owners; management"],
  [/maintenance|lubrication|asset register/, "Maintenance Planner", "Maintenance team; operations"],
  [/legal|compliance obligation|requirements register/, "Compliance Officer", "Management; department heads"],
  [/policy/, "", "All personnel; notice boards; interested parties on request"],
  [/inspection and test plan|\bitp\b/, "", "Site supervision; QC inspectors; {client}inspectors"],
  [/method statement/, "", "Work crew; supervisors; HSE; QC"],
  [/material (certificate|traceab|receiv)|mill certificate/, "Material Controller", "Store; QC; dossier file"],
  [/daily (site|operations)|shift handover/, "Shift or Site Supervisor", "Next shift; discipline lead"]
];
const RECORD = new Set(["REG", "RPT", "CHK", "MIN", "CER", "TRN", "SCH", "LST"]);
const purpose = (t, c, kind) => kind === "company" ? (RECORD.has(t) ? "Record or live list" : "Controlled for use") : c === "N" ? "Internal use" : c === "I" ? "IFI" : /DWG|DIA|DTS|SPC|CAL|LST|MTX/.test(t) ? (c === "A" ? "IFR > IFA > IFC" : "IFR > IFC") : /REG|RPT|CHK|CER|DOS|SCH|MIN|TRN/.test(t) ? (c === "A" ? "IFA" : "IFR") : (c === "A" ? "IFR > IFA > IFU" : "IFR > IFU");
const retention = (t, d, kind) => d === "HS" && /REG|RPT|RSK|CHK|CER|DOS|TRN/.test(t) ? "HSE record: legal minimum" : /DWG|DIA|CAL|MAN|SPC|DTS/.test(t) && kind !== "company" ? "Life of the asset" : /CER|DOS/.test(t) ? (kind === "company" ? "Validity plus one audit cycle" : "Life of the asset") : t === "ITP" || /RPT|REG|CHK/.test(t) ? (kind === "company" ? "Three years (proposed)" : "Contract liability period") : kind === "company" ? "While valid; old issue archived" : "Contract liability period";
const reviewDue = (t, stage, kind) => stage === "W" ? "Live: at each entry" : stage === "R" ? "Every month" : stage === "A" ? "Every 12 months" : kind === "company" ? (t === "POL" || t === "RSK" ? "Every 12 months" : /PLN|LST|MTX/.test(t) ? "Every 12 months or on change" : "Every 3 years or on change") : t === "RSK" || t === "PLN" ? "On change, at least yearly" : /PRO|MST/.test(t) ? "On change of method or lesson learned" : "On design or scope change";
// Guess type and discipline of a document title typed by the user.
const GUESS_T = [["MST", /method statement|технологическ\p{L}* карт|метод\p{L}* (?:работ|производств)|(?<!\p{L})ппр(?!\p{L})|iş metod/u], ["ITP", /inspection and test plan|\bitp\b|план\p{L}* (?:контрол|инспекц)/u], ["RSK", /risk assessment|\bjsa\b|hazid|оценк\p{L}* риск|risk qiym/u], ["MAN", /manual|руководство|təlimat kitab/u], ["POL", /policy|политик|siyasət/u], ["PRO", /procedure|instruction|процедур|инструкц|порядок|prosedur|təlimat/u], ["REG", /register|\blog\b|реестр|журнал|reyestr|jurnal/u], ["CAL", /calculation|study|analysis|расч[её]т|анализ|hesablama/u], ["DTS", /data ?sheet/], ["DIA", /diagram|schematic|p&id|\bpfd\b/], ["DWG", /drawing|layout|isometric|section|elevation|черт[её]ж|(?<!\p{L})план расположен|схем|çertyoj|sxem/u], ["SPC", /specification|basis|спецификац|техническ\p{L}* задани|spesifikasiya/u], ["CER", /certificate|сертификат|свидетельств|паспорт|sertifikat/u], ["SCH", /schedule|programme|график|qrafik/u], ["MTX", /matrix|матриц|matris/u], ["LST", /\blist\b|index|перечень|список|siyahı/u], ["CHK", /check ?(list|sheet)|чек-?лист|yoxlama vərəq/u], ["FRM", /form\b|template/], ["DOS", /dossier|file|package/], ["PLN", /plan\b|план|\bplan/u], ["RPT", /report|record|result|отч[её]т|протокол|акт(?!\p{L})|hesabat|protokol/u]];
const GUESS_D = [["HS", /hse|safety|emergency|permit|ppe|health|first aid|rescue|охран\p{L}* труда|безопасн|аварийн|təhlükəsizlik|əməyin/u], ["EV", /environment|waste|spill|emission|эколог|отход|окружающ|ekoloji|tullantı|ətraf mühit/u], ["QA", /quality|weld|ndt|inspection|\bitp\b|coating|calibration|nonconform|качеств|сварк|сварщик|калибровк|неразруш|keyfiyyət|qaynaq/u], ["FS", /fire|пожар|yanğın/u], ["EL", /electric|cable|switchgear|transformer|earthing|lighting|электр|кабел|подстанц|заземлен|elektrik|kabel/u], ["IN", /instrument|control system|loop|scada|кип(?!\p{L})|автоматик|avtomatika/u], ["PI", /piping|pipe|valve|isometric|трубопровод|арматур|boru/u], ["PS", /process|p&id|hazop|\bpfd\b/], ["ST", /steel|structur|металлоконструкц|конструктив|konstruksiya/u], ["CV", /civil|concrete|foundation|excavation|soil|road|drainage|бетон|фундамент|земляны|грунт|дренаж|beton|bünövrə/u], ["AR", /architect|facade|finish|архитектур|фасад|memarlıq/u], ["HV", /hvac|ventilation|duct|вентиляц|кондиционир|ventilyasiya/u], ["ME", /mechanic|pump|equipment|crane|vessel|tank|насос|оборудован|кран(?!\p{L})|резервуар|nasos|avadanlıq/u], ["CO", /commission|start-up|punch|пуско-?налад|ввод\p{L}* в эксплуатац|işəsalma/u], ["PU", /purchase|supplier|procure|vendor|закупк|поставщик|satınalma|təchizatçı/u], ["CN", /construction|erection|method|scaffold|site|строительств|монтаж|леса(?!\p{L})|tikinti|quraşdırma/u], ["PM", /schedule|progress|organi[sz]ation|meeting|contract|execution|организационн|совещан|layihə idarə/u]];
const guess = (tbl, t, d) => (tbl.find(([, re]) => re.test(t)) || [d])[0];

// Status and revision as people write them at the end of a row.
const ROW_STATUS = /^(approved|for approval|issued(?: for \p{L}+)?|draft|in review|under review|for review|for information|planned|superseded|obsolete|cancelled|rejected|closed|ifr|ifa|ifc|ifi|afc|as[- ]built|утвержден\p{L}*|на (?:согласовании|утверждении|проверке)|проект|черновик|выпущен\p{L}*|отменен\p{L}*|təsdiq\p{L}*|layihə|qaralama|baxışda)$/iu;
const ROW_REV = /^(?:(?:rev(?:ision)?|ред|редакция|reviziya)\.?\s*([A-ZА-Я0-9.]{1,4})|([A-Z]|[PC]\d{1,2}|\d{1,2}))$/iu;
// Cells separated by commas, semicolons or bars, or "rev B Approved" at the end: taken apart from the end, so a comma inside a title stays.
function typedRow(line) {
  let cells = String(line).trim().split(/\s*[,;|]\s*/);
  const tail = /^(.*?\S)\s+(?:rev(?:ision)?|ред|reviziya)\.?\s*([A-ZА-Я0-9.]{1,4})(?:\s+(\S.*))?$/iu.exec(cells[cells.length - 1]);
  if (tail && (!tail[3] || ROW_STATUS.test(tail[3]))) cells.splice(-1, 1, tail[1], "rev " + tail[2], ...(tail[3] ? [tail[3]] : []));
  const isNumber = x => /\d/.test(x) && /[-_/.]/.test(x) && !/\s/.test(x);
  if (/^\d{1,4}\.?$/.test(cells[0]) && cells.length > 2) cells.shift();
  const status = cells.length > 1 && ROW_STATUS.test(cells[cells.length - 1]) ? cells.pop() : "";
  const rm = cells.length > 1 && ROW_REV.exec(cells[cells.length - 1]), revision = rm ? (rm[1] || rm[2]) : "";
  if (rm) cells.pop();
  let number = cells.length > 1 && isNumber(cells[0]) ? cells.shift() : "", title = cells.join(", ");
  if (!number) {
    const m = title.match(/^([A-ZА-ЯƏÖÜĞŞÇİ0-9]{1,12}(?:[-_/.][A-ZА-ЯƏÖÜĞŞÇİ0-9]{1,12}){1,8})\s*(?:[:–—-]\s*|\s+)(.{3,})$/);
    if (m && /\d/.test(m[1]) && /\p{L}/u.test(m[1])) [number, title] = [m[1], m[2].trim()];
  }
  return { number, title, ...(revision ? { revision } : {}), ...(status ? { status } : {}) };
}
// One row per line; "a; b" on one line means two titles, unless the line is a numbered row with its cells.
export const rowLines = v => String(v ?? "").split(/\n+/).flatMap(l => /^\s*(\d{1,4}\s*;\s*)?\S*\d\S*\s*;/.test(l) ? [l] : l.split(/\s*;\s*/)).map(x => x.trim()).filter(Boolean);
// One line typed by the client, or a row pasted from Excel: number <tab> title <tab> revision <tab> status.
export function parseUserRow(line) {
  if (!String(line).includes("\t")) return typedRow(line);
  const cells = String(line).split("\t").map(x => x.trim());
  if (cells.length >= 3 || (cells.length === 2 && /\d/.test(cells[0]) && !/\s/.test(cells[0]))) {
    if (/^\d{1,4}\.?$/.test(cells[0]) && cells.length > 2) cells.shift();
    const numbered = /\d/.test(cells[0]) && !/\s/.test(cells[0]);
    const [number, title, revision, status] = numbered ? cells : ["", ...cells];
    return /^(document |doc\.? )?(no\.?|number|title)$/i.test(title || "") ? { number: "", title: "" } : { number, title: title || "", ...(revision && revision.length <= 6 ? { revision } : {}), ...(status && status.length <= 40 ? { status } : {}) };
  }
  return typedRow(cells.join(" ").trim());
}
const TOK = { PROJECT: "P", PROJ: "P", PRJ: "P", CONTRACT: "P", ORIGINATOR: "O", ORIG: "O", ORG: "O", COMPANY: "O", CONTRACTOR: "O", DISCIPLINE: "D", DISC: "D", DEPARTMENT: "D", DEPT: "D", TYPE: "T", DOCTYPE: "T", DOC: "T", SEQUENCE: "S", SEQ: "S", SERIAL: "S", NUMBER: "S", NUM: "S", NO: "S" };
// Turns "[PROJECT]-[DISCIPLINE]-[TYPE]-[0001]" (brackets optional) into a formatter; null when the rule is not a readable pattern.
export function numberPattern(rule) {
  const m = String(rule || "").replace(/[\[\]{}<>()]/g, "").replace(/DOC(?:UMENT)?[ _]?TYPE/gi, "TYPE").match(/[A-Za-z0-9]+(?:\s?[-_/.]\s?[A-Za-z0-9]+){1,8}/);
  if (!m) return null;
  const parts = m[0].split(/\s?([-_/.])\s?/), out = []; let seq = false, keys = false;
  for (let i = 0; i < parts.length; i++) {
    if (i % 2) { out.push({ lit: parts[i] }); continue; }
    const u = parts[i].toUpperCase();
    if (TOK[u]) { out.push({ k: TOK[u], w: 4 }); if (TOK[u] === "S") seq = true; if ("DT".includes(TOK[u])) keys = true; }
    else if (/^(0+1?|X{2,}|N{2,}|#+)$/.test(u)) { out.push({ k: "S", w: u.length }); seq = true; }
    else if (/^(AREA|UNIT|SYSTEM|PHASE|ZONE|LOCATION|REV|REVISION)$/.test(u)) return null;
    else out.push({ lit: parts[i] });
  }
  return seq && keys ? out : null;
}
const code = (v, d) => str(v).toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10) || d;

const reviewDays = i => { const n = Math.round(Number(str(i.dc_review_days))); return n > 0 && n <= 90 ? n : 0; };
// Documents that should have been submitted before today: the client must hear it, not find it in the table.
export const lateRows = (rows, today = new Date().toISOString().slice(0, 10)) => rows.filter(r => r.submit_by && r.submit_by < today).length;
const stageDates = i => Object.fromEntries([[TENDER, i.dc_date_start], [STAGES.M, i.dc_date_mobilisation], [STAGES.T, i.dc_date_testing], [STAGES.H, i.dc_date_handover], [STAGES.S, i.dc_date_start]].filter(([, v]) => validDate(str(v))).map(([k, v]) => [k, str(v)]));
// Numbers, codes, summary and gates are always computed here, so they are consistent whatever engine wrote the rows.
export function finaliseRegister(doc, intake, lib, kind) {
  const rows = Array.isArray(doc.register_rows) ? doc.register_rows : [];
  const D = lib?.disciplines || {}, T = lib?.types || {};
  const codeOf = (map, v, d) => { const s = str(v); if (map[s.toUpperCase()]) return s.toUpperCase(); const n = norm(s); return (Object.entries(map).find(([, x]) => norm(x) === n) || [d])[0]; };
  const seen = new Set();
  doc.register_rows = rows.filter(r => { const k = norm(r?.document_title); if (!k || seen.has(k)) return false; seen.add(k); return true; });
  const rule = own(intake.document_numbering) ? str(intake.document_numbering) : DC_DEFAULTS[kind].numbering;
  const pat = numberPattern(rule), given = new Set(rowLines(intake.register_rows).map(x => parseUserRow(x).number).filter(Boolean)), used = new Set(given), seq = {};
  const P = code(intake.project_code, "PRJ"), O = code(intake.originator_code, "ORG");
  const order = Object.keys(D), kept = new Set();
  doc.register_rows.forEach(r => { r._d = codeOf(D, r.discipline, guess(GUESS_D, norm(r.document_title), kind === "company" ? "MS" : "PM")); r._t = codeOf(T, r.document_type, guess(GUESS_T, norm(r.document_title), "DOS")); });
  doc.register_rows.sort((a, b) => order.indexOf(a._d) - order.indexOf(b._d));
  const BLANK = ["originator", "checker", "approver", "revision", "status", "issue_purpose", "review_class", "planned_issue_date", "actual_issue_date", "review_due_date", "distribution", "transmittal_reference", "retention", "comments"];
  for (const r of doc.register_rows) for (const k of BLANK) if (!str(r[k])) r[k] = "To be confirmed";
  for (const r of doc.register_rows) {
    r.discipline = D[r._d] || str(r.discipline) || "General"; r.document_type = T[r._t] || str(r.document_type) || "Document";
    if (given.has(str(r.document_number)) && !kept.has(r.document_number)) kept.add(r.document_number);
    else if (pat) {
      const make = n => pat.map(x => x.lit !== undefined ? x.lit : x.k === "P" ? P : x.k === "O" ? O : x.k === "D" ? r._d : x.k === "T" ? r._t : String(n).padStart(x.w, "0")).join("");
      const key = make(0); do { seq[key] = (seq[key] || 0) + 1; } while (used.has(make(seq[key])));
      r.document_number = make(seq[key]); used.add(r.document_number);
    } else r.document_number = "To be allocated";
  }
  const tc = new Map(), dc = new Map(), days = reviewDays(intake), dates = stageDates(intake);
  for (const r of doc.register_rows) { planDates(r, dates, days); dc.set(r._d, r.discipline); tc.set(r._t, r.document_type); delete r._d; delete r._t; }
  const late = lateRows(doc.register_rows);
  if (late) (doc.missing_information ||= []).unshift(late + (late === 1 ? " document has" : " documents have") + " a \"submit by\" date that has already passed. Agree new dates or a shorter review time with the client before the register is issued");
  Object.assign(doc, summarise(doc.register_rows));
  doc.discipline_codes = [...dc].map(([k, v]) => k + " - " + v); doc.type_codes = [...tc].map(([k, v]) => k + " - " + v);
  doc.document_numbering_rule = rule + (pat ? ". Example: " + (doc.register_rows.find(r => r.document_number)?.document_number || "") : ". Numbers are allocated by the Document Controller, because this rule cannot be filled in automatically from the information supplied.") + (own(intake.document_numbering) ? "" : " (standard proposal, used because no approved convention was supplied)");
  return doc;
}

export function buildRegister(lib, intake, templateId) {
  const pack = lib.packs[str(intake.library_id)] || null;
  const chosen = list(intake.dc_disciplines).map(x => x.toUpperCase()).filter(x => lib.disciplines[x]);
  const extra = rowLines(intake.register_rows).map(parseUserRow).filter(r => r.title.length > 2);
  if (!pack && !chosen.length && !extra.length) return null;
  const kind = pack ? pack.kind : templateId === "DC-02" ? "company" : "project";
  let src = pack ? [...pack.modules.flatMap(m => lib.modules[m]), ...pack.rows] : Object.entries(lib.modules).filter(([k]) => kind === "company" ? k === "gate" : !["gate", "qms", "ohs", "ems", "weld", "coat", "off"].includes(k)).flatMap(([, r]) => r);
  if (chosen.length) src = src.filter(r => chosen.includes(r[0]));
  if (/^key/i.test(str(intake.dc_size))) src = src.filter(r => kind === "company" ? r[3] === "S" : r[4] === "A" || (r[4] === "R" && "KM".includes(r[3])));
  if (src.length && src.length < 12 && pack) src = [...pack.modules.flatMap(m => lib.modules[m]), ...pack.rows];
  const R = kind === "company" ? C_ROLES : ROLES, base = kind === "company" ? C_ROLES.MS : ROLES.PM;
  const firstRev = own(intake.revision_scheme) ? "First issue" : kind === "company" ? "00" : "A";
  const mk = ([d, title, t, st, c, note]) => {
    const ro = [...(R[d] || ROLES[d] || base)], sub = SUBJECT.find(([re]) => (!["IT", "LB", "FD", "BC", "TR"].includes(d) || re.source === "policy") && re.test(title.toLowerCase()));
    if (sub) { if (sub[1] && sub[1] !== ro[1] && !(t === "DWG" && d !== "CN")) ro[0] = sub[1]; if (c === "N" || kind === "company" || t !== "DWG") ro[3] = sub[2].replace("{client}", kind === "company" ? "" : "client "); }
    else if (t === "DWG" && kind !== "company") ro[0] = ro[0].replace(/ Engineer$/, " Designer");
    if (kind === "company") { ro[0] = ro[0].replace("Project Secretary", "Management Secretary"); ro[3] = ro[3].replace("Project management", "Management"); }
    if (t === "CER" && kind !== "company" && /certificate|approval|calibration/i.test(title) && !/taking-over|ready for start-up|handback|hydrocarbon-free|falsework|hydrostatic|declaration|management system/i.test(title)) ro[0] = "Issuing body or supplier; collected by " + ro[0];
    if (/^taking-over certificate/i.test(title)) { ro[0] = "Project Manager"; ro[1] = "Commissioning Manager"; ro[2] = "Client Representative"; }
    ro[3] = ro[3][0].toUpperCase() + ro[3].slice(1);
    if (kind !== "company" && c !== "N" && !/client/i.test(ro[3])) ro[3] = "Client; " + (/^[A-Z][a-z]/.test(ro[3]) ? ro[3][0].toLowerCase() + ro[3].slice(1) : ro[3]);
    // Internal records stay in the company: the client is not on their distribution list.
    if (c === "N" && kind !== "company") { const own = ro[3].split(/\s*;\s*/).filter(x => !/\bclient\b/i.test(x)).join("; ") || "project team"; ro[3] = own[0].toUpperCase() + own.slice(1); }
    return { document_number: "", document_title: title, document_type: t, discipline: d, originator: ro[0], checker: ro[1], approver: ro[2] + (kind !== "company" && c === "A" && !/client/i.test(ro[2]) ? " + client" : ""), revision: firstRev, status: kind === "company" ? "Draft" : "Planned", issue_purpose: purpose(t, c, kind), review_class: CLASS[c], planned_issue_date: str(intake.library_id) === "tender_package" && st === "K" ? TENDER : STAGES[st], actual_issue_date: "Not issued", review_due_date: reviewDue(t, st, kind), distribution: ro[3], transmittal_reference: c === "N" ? "Not required (internal)" : "At first issue", retention: retention(t, d, kind), comments: note };
  };
  const rows = src.map(mk);
  // Titles typed by the client: update the matching library row or add a new one.
  const tok = s => new Set(norm(s).split(" ").filter(w => w.length > 2 && !["and", "the", "for", "with"].includes(w)));
  let added = 0;
  for (const u of extra) {
    const a = tok(u.title); let hit = null, best = 0;
    for (const r of rows) { const b = tok(r.document_title); let n = 0; for (const w of a) if (b.has(w)) n++; const s = n / Math.max(a.size, b.size, 1); if (s > best) { best = s; hit = r; } }
    if (hit && best >= 0.75) { hit.document_title = u.title; if (u.number) hit.document_number = u.number; if (u.revision) hit.revision = u.revision; if (u.status) hit.status = u.status; continue; }
    const n = norm(u.title) + " " + u.title.toLowerCase(), t = guess(GUESS_T, n, "DOS"), d = guess(GUESS_D, n, kind === "company" ? "MS" : "PM");
    const r = mk([d, u.title, t, kind === "company" ? "S" : /DWG|DIA|CAL|DTS|SPC/.test(t) ? "E" : "B", kind === "company" ? "N" : "R", "Added by the client; confirm stage and review class"]);
    if (u.number) r.document_number = u.number; if (u.revision) r.revision = u.revision; if (u.status) r.status = u.status; rows.push(r); added++;
  }
  if (!rows.length) return null;
  const project = str(intake.project), loc = str(intake.location), what = pack ? pack.name : str(intake.task) || "the project";
  const def = DC_DEFAULTS[kind], exch = list(intake.dc_exchange), parties = list(intake.dc_parties);
  const missing = [];
  if (!project) missing.push(kind === "company" ? "Company name" : "Project and client name");
  if (kind !== "company" && !str(intake.project_code)) missing.push("Project code for the numbers (PRJ is a placeholder)");
  if (!str(intake.originator_code)) missing.push("Company code for the numbers (ORG is a placeholder)");
  if (kind !== "company" && !loc) missing.push("Project location and country, needed for legal retention periods");
  if (pack && str(intake.library_id) === "tender_package") { if (!validDate(str(intake.dc_date_start))) missing.push("Tender submission date"); }
  else if (kind !== "company") {
    if (!reviewDays(intake)) missing.push("Client review period in days, from the contract");
    missing.push("Deadline for kick-off documents after contract start, from the contract");
    const need = [["mobilisation", "dc_date_mobilisation"], ["testing or start-up", "dc_date_testing"], ["handover", "dc_date_handover"]], none = need.filter(([, k]) => !validDate(str(intake[k]))).map(([n]) => n);
    if (none.length) missing.push("Dates from the approved schedule: " + none.join(", "));
    const got = need.map(([, k]) => str(intake[k])).filter(validDate); if (got.some((v, i) => i && v < got[i - 1])) missing.push("Milestone dates are not in time order; check them against the schedule");
  }
  if (!own(intake.approval_workflow)) missing.push("Names of the persons who hold the proposed roles");
  const doc = {
    title: (kind === "company" ? "Controlled Document Register - " : templateId === "DC-03" ? "Document Control Procedure and Master Document Register - " : "Master Document Register - ") + (project || what),
    purpose_scope: (kind === "company" ? "This register lists the controlled documents and records of " + (project || "the company") + " for: " + what + ". It is the only source for the valid revision of each document." : "This register lists the documents to be prepared, reviewed, issued and handed over for " + (project ? project + " (" + what + ")" : what) + (loc ? " in " + loc : "") + ". It shows who prepares, checks and approves each document, when it is needed and which work it releases.") + (str(intake.task) && !/^(master|controlled) document register:/i.test(str(intake.task)) && norm(intake.task) !== norm(what) ? " Purpose stated by the client: " + str(intake.task) + "." : ""),
    document_numbering_rule: "", revision_scheme: own(intake.revision_scheme) ? str(intake.revision_scheme) : def.revision + " (standard proposal)",
    approval_workflow: own(intake.approval_workflow) ? list(intake.approval_workflow) : kind === "company" ? ["Originator drafts the document with the people who do the work", "Checker confirms that it matches real practice and the standard", "Approver signs and sets the effective date", "Document Controller publishes it, updates this register and withdraws the old issue", "Users are informed and trained where the change affects their work"] : ["Originator prepares the document and completes a self-check", "Checker reviews technical content and interfaces; comments are closed before approval", "Approver authorises the issue; approver and originator are different persons", "Document Controller checks number, revision and format, then issues it with a transmittal", "Client replies with a return code; class A documents release work only after code 1, or code 2 where the client states that work may proceed", "Originator closes comments and issues the next revision with the comment sheet"],
    status_definitions: own(intake.document_statuses) ? list(intake.document_statuses) : def.statuses,
    distribution_controls: [...(own(intake.distribution_rules) ? list(intake.distribution_rules) : []), ...(exch.length ? exch.map(x => ({ "EDMS / common data environment": "EDMS is the master location; access rights follow the distribution column", "Shared company folder": "Shared folder: read-only for users, only the Document Controller can write", "E-mail with transmittal": "E-mail issues always carry a numbered transmittal; an attachment without one is not a formal issue", "Controlled paper copies on site": "Paper copies are stamped, numbered and signed for; old copies are collected on the day of the new issue" })[x] || x) : ["Master files are kept in one location named by the Document Controller"]), ...(parties.length ? ["Parties that receive documents: " + parties.join(", ")] : []), "Printed copies without a control stamp are for information only"],
    submission_rule: kind !== "company" && reviewDays(intake) && Object.keys(stageDates(intake)).length ? "Submit by = date needed minus two client review periods of " + reviewDays(intake) + " calendar days for approval documents (first review and resubmission) and one period for review documents. Proposed rule." : "",
    register_columns: ["Number: unique, never reused", "Review class: A approval, R review, I information", "Planned issue: the stage that needs the document", "Issue purpose: planned route of issues", "Control note: what to verify for this document"],
    procedure_sections: templateId === "DC-03" ? lib.procedure.filter(x => kind !== "company" || !/client review|comment resolution/i.test(x.heading)).map(s => ({ heading: s.heading, items: s.items.map(x => x.replaceAll("{project}", project || (kind === "company" ? "the company" : "the project"))) })) : [],
    register_rows: rows, register_summary: [], release_gates: [], discipline_codes: [], type_codes: [],
    assumptions: ["Document list proposed by the AI generator for: " + what + "; delete rows that do not apply to the contract", "Roles, review classes and retention are proposals until the client confirms them", ...(added ? [added + " document" + (added > 1 ? "s" : "") + " added from the client's own list"] : [])],
    missing_information: missing,
    review_checks: ["Compare the list with the contract document requirements", "Confirm review classes with the client document controller", "Check that every class A document is planned before the work it releases"],
    references_and_basis: kind === "company" ? ["ISO 9001, ISO 14001 and ISO 45001, clause 7.5 Documented information", "ISO 10013 guidance on documented information", "ISO 15489-1 records management"] : ["ISO 9001 clause 7.5 Documented information", "ISO 10005 quality plans", "ISO 19650 principles for information management", "ISO 15489-1 records management"]
  };
  return { doc, kind, pack };
}
// Library rows split into discipline chunks: reference for the paid engine and fallback when a call fails.
export function registerChunks(lib, intake, templateId, size = 14, maxChunks = 14) {
  const b = buildRegister(lib, intake, templateId);
  if (!b) return null;
  const rows = b.doc.register_rows, n = Math.max(size, Math.ceil(rows.length / maxChunks)), groups = new Map(), chunks = [];
  for (const r of rows) { if (!groups.has(r.discipline)) groups.set(r.discipline, []); groups.get(r.discipline).push(r); }
  for (const g of groups.values()) for (let i = 0; i < g.length; i += n) {
    const part = g.slice(i, i + n), last = chunks[chunks.length - 1];
    if (last && last.length + part.length <= n) last.push(...part); else chunks.push([...part]);
  }
  return { ...b, chunks };
}
// Rows written by the paid engine get the remaining register fields from the same rules as the library rows.
export function completeRow(r, kind, revision) {
  const t = str(r.document_type).toUpperCase(), c = str(r.review_class)[0] || "R", st = Object.keys(STAGES).find(k => STAGES[k] === r.planned_issue_date) || "B";
  return { ...r, document_number: str(r.document_number), revision, status: kind === "company" ? "Draft" : "Planned", issue_purpose: purpose(t, c, kind), actual_issue_date: "Not issued", review_due_date: reviewDue(t, st, kind), transmittal_reference: c === "N" || c === "I" && kind === "company" ? "Not required (internal)" : "At first issue", retention: retention(t, str(r.discipline).toUpperCase(), kind) };
}
