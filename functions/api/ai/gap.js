// Gap analysis of a client's own documents (paid plans), by rules and without a model call.
// It checks which documents a company of this profile needs, which uploaded file covers each one, and whether the
// expected parts are present in the text. It judges presence, not the quality of the reasoning, and says so.
const str = (v, n = 1500) => String(v ?? "").trim().slice(0, n);
const norm = v => String(v || "").toLowerCase().replace(/ё/g, "е").replace(/ə/g, "e").replace(/ı|i̇/g, "i").replace(/ö/g, "o").replace(/ü/g, "u").replace(/ş/g, "s").replace(/ç/g, "c").replace(/ğ/g, "g");

// Parts looked for inside a document: label and the words that show it, in English, Russian and Azerbaijani.
const PART = {
  number: ["Document number", /doc(ument)?\.? ?(no\b|number|ref|code)|document id|номер документа|шифр|sened(in)? (nomre|kodu)/],
  revision: ["Revision or version", /\brev(ision|\.)? ?[:.#]?\s?\d|\brevision\b|\bversion\b|\bissue no|ревизи|редакци|версия|reviziya|versiya/],
  date: ["Date", /\b\d{1,2}[./-]\d{1,2}[./-](19|20)\d{2}\b|\b(19|20)\d{2}-\d{2}-\d{2}\b|\b\d{1,2} (january|february|march|april|may|june|july|august|september|october|november|december) (19|20)\d{2}/],
  approval: ["Approval and signature", /approv|authori[sz]ed by|signature|signed|утвержд|согласовано|подпис|tesdiq|imza/],
  owner: ["Named responsibility", /responsib|owner|manager|supervisor|ответствен|руководител|исполнител|mesul|rehber|mudir/],
  scope: ["Scope or purpose", /\bscope\b|\bpurpose\b|область (применения|действия)|назначение|\bцель\b|tetbiq sahesi|meqsed/],
  review: ["Review interval", /review(ed)? (date|period|annually|every)|next review|annual review|пересмотр|yeniden bax/],
  commit: ["Commitment statement", /commit|we will|стремимся|обязу|обязательств|ohdelik/],
  objective: ["Objectives", /objective|target|\bkpi|цел[иь]|показател|meqsed|hedef/],
  measure: ["Measurable target and deadline", /\d+ ?%|zero |\bby (19|20)\d{2}|deadline|target date|срок|muddet/],
  hazard: ["Hazards", /hazard|опасност|tehluke/],
  control: ["Control measures", /control measure|\bcontrols?\b|mitigat|precaution|меры (управления|контроля|безопасности)|мероприяти|nezaret tedbir|tedbir/],
  rating: ["Risk rating", /risk (rating|level|score|matrix)|likelihood|probability|severity|residual|вероятност|тяжест|уровень риска|ehtimal|agirliq|risk seviyy/],
  impact: ["Environmental aspects and impacts", /aspect|impact|аспект|воздейств|aspekt|tesir/],
  action: ["Actions with owner and date", /action|corrective|действи|мероприят|duzeldici|tedbir/],
  legal: ["Laws or legal references", /\bact\b|regulation|directive|\blaw\b|\bcode\b|закон|постановлени|правила|qanun|qerar/],
  evaluation: ["Evaluation of compliance", /complian|evaluat|оценк[аи] соответств|соблюден|uygunluq/],
  competence: ["Training and competence", /training|competen|certificat|обучени|квалификац|удостовер|telim|sertifikat/],
  expiry: ["Expiry or refresher dates", /expir|valid (until|to)|refresher|due date|действительно до|срок действия|etibarliliq/],
  status: ["Status of documents", /status|current|obsolete|superseded|статус|действующ|отменен/],
  steps: ["Work steps in order", /step ?\d|sequence|method|этап|шаг|последовательност|ardicilliq|merhele/],
  ppe: ["Protective equipment", /\bppe\b|helmet|gloves|harness|сиз\b|каска|перчатк|qoruyucu|dubulga/],
  contacts: ["Emergency contacts", /emergency (contact|number|telephone|phone)|\b(999|911|112|103)\b|телефон|elaqe nomre|telefon/],
  evacuation: ["Evacuation and assembly point", /evacuat|assembly point|muster|эвакуац|место сбора|texliye|toplanis/],
  drill: ["Drills", /drill|exercise|учени|тренировк|mesq|telim-mesq/],
  cause: ["Root cause", /root cause|why[- ]why|5 why|коренн|причин|sebeb/],
  findings: ["Findings and evidence", /finding|evidence|non.?conform|observation|несоответств|свидетельств|наблюдени|uygunsuzluq/],
  programme: ["Programme or schedule", /programme|program\b|schedule|\bplan\b|frequency|график|программа|периодичност|plan-qrafik|qrafik/],
  decision: ["Decisions and outputs", /decision|output|resolved|решени|протокол|qerar/],
  inputs: ["Review inputs", /input|performance|previous (review|action)|результат|входные|netice/],
  criteria: ["Selection or acceptance criteria", /criteria|criterion|accept|критери|приемк|meyar|qebul/],
  hold: ["Hold and witness points", /hold point|witness|\bh\/w\b|точк[аи] (остановки|контроля)|saxlanma/],
  attendance: ["Attendance record", /attend|participant|присутств|участник|ф\.?и\.?о|istirakci/],
  interested: ["Interested parties and issues", /interested part|stakeholder|internal (and|&) external|заинтересованн|maraqli teref/]
};
const BASE = ["number", "revision", "date", "approval", "owner"];

// id, name, standards, clause, why, words that identify the document, parts, studio tab, activity
const DOCS = [
  ["scope_context", "Context, interested parties and scope of the system", ["9001", "14001", "45001"], "4.1 to 4.3", "The system has to say what it covers and for whom", /interested part|context of the organi|scope of the (management|quality|environmental)|контекст организации|заинтересованн|teskilatin konteksti/, ["scope", "interested"]],
  ["policy", "Policy", ["9001", "14001", "45001"], "5.2", "Required written statement of top management", /\bpolicy\b|политика|siyaset/, ["commit", "objective", "approval", "date"]],
  ["objectives", "Objectives and plans to achieve them", ["9001", "14001", "45001"], "6.2", "Objectives must be measurable, owned and dated", /objectives (and|&|register|plan)|\bkpi\b|цели (и|в области)|meqsedler/, ["objective", "measure", "owner", "date"]],
  ["risk", "Hazard identification and risk assessments", ["45001"], "6.1.2", "Every work activity needs assessed hazards and controls", /risk assessment|\bjsa\b|\bjha\b|hazid|hazard identification|risk register|оценк[аи] рисков|risklerin qiymetlendirilmesi|risk qiymetlendir/, ["hazard", "control", "rating", "owner", "date"], "Risk Assessment"],
  ["aspects", "Environmental aspects and impacts register", ["14001"], "6.1.2", "Significant aspects drive the environmental controls", /environmental aspect|aspects? (and|&) impacts?|экологическ\S* аспект|ekoloji aspekt/, ["impact", "rating", "control", "owner"]],
  ["quality_risk", "Quality risks and opportunities", ["9001"], "6.1", "Risks to the product or service and actions for them", /risks? (and|&) opportunit|quality risk|риски и возможности|riskler ve imkanlar/, ["rating", "action", "owner"]],
  ["legal", "Register of legal and other requirements", ["14001", "45001"], "6.1.3 and 9.1.2", "Laws must be identified and compliance evaluated", /legal (and other )?(register|requirements)|compliance obligations|реестр (законодательных|правовых)|правовые требования|qanunvericilik telebleri|huquqi teleb/, ["legal", "evaluation", "owner", "review"], "Legal Register"],
  ["training", "Training and competence matrix", ["9001", "14001", "45001"], "7.2", "People must be competent and the records kept", /training (matrix|plan|record|register)|competence (matrix|record)|матрица (обучения|компетен)|план обучения|telim (plani|matrisi)/, ["competence", "expiry", "owner"]],
  ["doc_control", "Document control procedure or register", ["9001", "14001", "45001"], "7.5", "Only current approved documents may be in use", /document control|control of documented|document register|master document|управлени[ея] документ|реестр документов|senedlerin idare/, ["number", "revision", "status", "approval", "owner"], "Document Control Register"],
  ["method", "Method statements or work procedures", ["45001", "9001"], "8.1", "Higher-risk work needs a planned, safe sequence", /method statement|work (procedure|instruction)|safe system of work|технологическ\S* карт|проект производства работ|инструкция по (выполнению|охране)|is proseduru|metod beyani/, ["scope", "steps", "hazard", "control", "ppe", "owner", "approval"], "Method Statement"],
  ["emergency", "Emergency preparedness and response plan", ["14001", "45001"], "8.2", "Response must be planned and practised", /emergency (response|preparedness|plan|procedure)|план (действий при|ликвидации)\S* (чрезвычайн|авари)|план эвакуации|fovqelade hal/, ["contacts", "evacuation", "drill", "owner", "date"]],
  ["incident", "Incident reporting and investigation procedure", ["45001", "14001"], "10.2", "Events must be reported, investigated and closed", /incident (report|investigation|procedure|management)|accident (report|investigation)|расследовани[ея] (происшеств|инцидент|несчастн)|hadiselerin arasdirilmasi|bedbext hadise/, ["cause", "action", "owner", "date"], "Incident Report"],
  ["consult", "Toolbox talks and worker consultation records", ["45001"], "5.4 and 7.4", "Workers must be informed and consulted", /toolbox|tool box|safety (talk|meeting|committee)|consultation|инструктаж|комитет по охране|telimat jurnali|tehlukesizlik iclasi/, ["attendance", "date", "owner"], "Toolbox Talk"],
  ["supplier", "Supplier and contractor control", ["9001", "14001", "45001"], "8.4 and 8.1.4", "Bought services and contractors must be selected and checked", /(supplier|vendor|sub.?contractor|contractor) (evaluation|selection|control|management|assessment|approval)|approved supplier|оценк[аи] поставщик|управлени[ея] подрядчик|podratci\S* (qiymetlendir|idare)|techizatci/, ["criteria", "owner", "date", "review"]],
  ["itp", "Inspection and test plan", ["9001"], "8.6", "Release of work needs defined checks and acceptance", /inspection (and|&) test|\bitp\b|план контроля|входной контроль|карта контроля качества|yoxlama ve sinaq/, ["criteria", "hold", "owner", "approval"]],
  ["calibration", "Calibration register of measuring equipment", ["9001"], "7.1.5", "Measurements are only valid from checked instruments", /calibration|поверк[аи]|калибровк|kalibr/, ["expiry", "number", "owner"]],
  ["customer", "Customer satisfaction and complaints", ["9001"], "9.1.2", "Customer feedback must be monitored", /customer (satisfaction|complaint|feedback)|удовлетворенност|рекламаци|претензи|musteri (memnun|sikayet)/, ["findings", "action", "owner"]],
  ["audit", "Internal audit programme and reports", ["9001", "14001", "45001"], "9.2", "The system must be audited at planned intervals", /internal audit|audit (programme|program|plan|report|checklist)|внутренн\S* аудит|daxili audit/, ["programme", "findings", "action", "owner", "date"], "ISO Compliance Assistant"],
  ["mgmt_review", "Management review minutes", ["9001", "14001", "45001"], "9.3", "Top management must review the system and decide", /management review|анализ со стороны руководства|rehberlik terefinden (tehlil|nezerden)/, ["inputs", "decision", "action", "date", "attendance"]],
  ["capa", "Nonconformity and corrective action register", ["9001", "14001", "45001"], "10.2", "Problems must be corrected and their causes removed", /non.?conform|corrective action|\bncr\b|\bcapa\b|несоответстви|корректирующ|uygunsuzluq|duzeldici/, ["cause", "action", "owner", "date", "status"]],
  ["permit", "Permit-to-work procedure", ["45001"], "8.1.2", "Hazardous work needs written authorisation", /permit.to.work|\bptw\b|hot work permit|наряд.допуск|is icazesi/, ["scope", "control", "approval", "owner"], null, ["hot", "confined", "electrical", "excavation"]],
  ["lifting", "Lifting plan", ["45001"], "8.1", "Lifting operations must be planned", /lift(ing)? plan|план производства работ кран|ппркр|qaldirma plani/, ["steps", "control", "owner", "approval"], null, ["lifting"]],
  ["rescue", "Rescue plan for height or confined space work", ["45001"], "8.2", "Rescue cannot be improvised", /rescue plan|план спасения|план эвакуации пострадавш|xilasetme plani/, ["steps", "contacts", "owner"], null, ["height", "confined"]],
  ["waste", "Waste management plan and records", ["14001"], "8.1", "Waste must be classified, stored and transferred lawfully", /waste (management|transfer|register|plan)|обращени[ея] с отходами|управление отходами|tullanti/, ["control", "owner", "legal"]]
];
const PLACEHOLDER = /\[(insert|company|name|date|enter|client|project)[^\]]{0,40}\]|<(insert|company|name|date)[^>]{0,40}>|\bx{4,}\b|\btbd\b|\btbc\b|lorem ipsum|_{6,}|\[вставить[^\]]{0,40}\]/;
export const GAP_MAX_FILES = 40;

function classify(f) {
  const nameT = norm(f.name.replace(/[_-]+/g, " ")), head = norm(f.text.slice(0, 700)), body = norm(f.text);
  let best = null;
  for (const d of DOCS) {
    const re = new RegExp(d[5].source, "g");
    const inName = d[5].test(nameT), inHead = d[5].test(head), hits = Math.min((body.match(re) || []).length, 4);
    const score = (inName ? 6 : 0) + (inHead ? 4 : 0) + hits;
    if (score >= 4 && (!best || score > best.score)) best = { id: d[0], score };
  }
  return best;
}

function assess(f, d, year) {
  const t = norm(f.text), parts = [...new Set([...BASE, ...d[6]])];
  const lacking = parts.filter(k => !PART[k][1].test(t)).map(k => PART[k][0]);
  const issues = [];
  if (PLACEHOLDER.test(t)) issues.push("Unfilled template fields remain in the text");
  const years = (f.text.match(/(?<!\d)20\d{2}(?!\d)/g) || []).map(Number).filter(y => y <= year + 1);
  if (years.length && Math.max(...years) < year - 2) issues.push("Latest year found is " + Math.max(...years) + ": the document looks out of date");
  if (t.replace(/\s+/g, "").length < 700) issues.push("Very little text for this kind of document");
  const share = Math.round(100 * (parts.length - lacking.length) / parts.length);
  const level = share >= 80 && !issues.length ? "Good" : share >= 50 ? "Needs improvement" : "Weak";
  return { share, level, present: parts.filter(k => PART[k][1].test(t)).map(k => PART[k][0]), lacking, issues };
}

export function buildGap({ intake = {}, year = new Date().getFullYear() }) {
  const standards = str(intake.ga_standards, 100).split(/\s*[;,]\s*/).filter(s => ["9001", "14001", "45001"].includes(s));
  const activities = new Set(str(intake.ga_activities, 400).split(/\s*[;,]\s*/).filter(Boolean));
  const fail = (field, message) => ({ code: 200, fail: { status: "needs_clarification", missing_fields: [field], questions: [{ field, question: message }], message } });
  if (!standards.length) return fail("ga_standards", "Please tick at least one standard: ISO 9001, ISO 14001 or ISO 45001.");
  let files = [];
  try { files = JSON.parse(intake.ga_files || "[]"); } catch { files = []; }
  files = (Array.isArray(files) ? files : []).filter(f => f && typeof f.text === "string").slice(0, GAP_MAX_FILES).map(f => ({ name: str(f.name, 160) || "file", text: f.text.slice(0, 60_000) }));
  if (!files.length) return fail("ga_files", "Please upload at least one of your documents.");

  const needed = DOCS.filter(d => d[2].some(s => standards.includes(s)) && (!d[8] || d[8].some(a => activities.has(a))));
  const found = new Map(), unknown = [], unread = [];
  for (const f of files) {
    if (f.text.replace(/\s+/g, "").length < 100) { unread.push(f.name + ": no readable text (a scanned file has none)"); continue; }
    const c = classify(f);
    if (!c || !needed.some(d => d[0] === c.id)) { unknown.push(f.name); continue; }
    (found.get(c.id) || found.set(c.id, []).get(c.id)).push(f);
  }
  const rows = [], good = [], improve = [], missing = [];
  const rank = { Good: 3, "Needs improvement": 2, Weak: 1 };
  needed.forEach((d, i) => {
    const list = (found.get(d[0]) || []).map(f => ({ f, a: assess(f, d, year) })).sort((a, b) => rank[b.a.level] - rank[a.a.level] || b.a.share - a.a.share);
    const top = list[0];
    rows.push({ no: i + 1, document: d[1], clause: d[3], status: top ? "Present: " + top.a.level.toLowerCase() : "Missing", file: top ? list.map(x => x.f.name).join(", ") : "" });
    if (!top) {
      missing.push({ priority: ["risk", "legal", "policy", "emergency", "permit", "lifting", "rescue", "incident"].includes(d[0]) ? "High" : "Medium", document: d[1], clause: d[3], why_it_is_needed: d[4], how_to_get_it: d[7] ? "Create it in the " + d[7] + " tab" : "Prepare and approve this document" });
      return;
    }
    for (const { f, a } of list) {
      if (a.present.length) good.push(f.name + " (" + d[1] + "): " + a.present.join(", ").toLowerCase());
      if (a.level !== "Good") improve.push({ file: f.name, document: d[1], level: a.level, parts_found: a.share + "%", not_found: a.lacking.join(", ") || "-", other_problems: a.issues.join("; ") || "-" });
    }
  });
  missing.sort((a, b) => (a.priority === "High" ? 0 : 1) - (b.priority === "High" ? 0 : 1));
  const have = rows.filter(r => r.status !== "Missing"), count = l => have.filter(r => r.status === "Present: " + l).length;
  const company = str(intake.ga_company, 200), industry = str(intake.ga_industry, 120), country = str(intake.ga_country, 120), size = str(intake.ga_size, 60);
  const doc = {
    title: "Gap Analysis - " + (company || "Company documents") + " - ISO " + standards.join(" / "),
    company_profile: "Company: " + (company || "not stated") + ". Industry: " + (industry || "not stated") + ". Country: " + (country || "not stated") + ". People: " + (size || "not stated") + ".",
    result: [{ required: rows.length, present: have.length, missing: missing.length, good: count("good"), to_improve: count("needs improvement"), weak: count("weak"), coverage: Math.round(100 * have.length / rows.length) + "%" }],
    required_documents: rows,
    what_is_good: good.length ? good : ["No required document was recognised in the uploaded files"],
    what_to_improve: improve,
    what_is_missing: missing,
    next_steps: ["Prepare the High priority missing documents first", "Add the parts that were not found to the existing files, then approve and date them", "Run the analysis again with the updated files"],
    how_to_read_this: ["The check is automatic: it looks for each document and for the words that show its expected parts", "It does not judge whether the content is correct or suitable for the work, and it can miss a part written in unusual words", "It is not a certification audit"],
    files_not_matched: [...unknown.map(n => n + ": not recognised as one of the required documents"), ...unread]
  };
  if (!doc.what_to_improve.length) delete doc.what_to_improve;
  if (!doc.files_not_matched.length) delete doc.files_not_matched;
  doc.missing_information = [!company && "Company name", !industry && "Industry", !country && "Country"].filter(Boolean);
  // The texts of the files are never stored: only the profile and the file names.
  const facts = Object.fromEntries(Object.entries(intake).filter(([k, v]) => /^ga_/.test(k) && k !== "ga_files" && typeof v === "string").map(([k, v]) => [k, str(v, 600)]));
  facts.ga_file_names = files.map(f => f.name).join("; ").slice(0, 3000);
  return { doc, facts, model: "QHSE Expert library (rule-based)" };
}
