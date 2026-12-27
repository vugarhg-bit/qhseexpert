// Search landing page "Free HSE courses with certificate" (EN / AZ / RU) at /free-hse-courses/.
// Built from training/courses.json (Approved courses only) so new courses appear automatically.
// Called from tools/build-pages.js after build-seo.js; returns sitemap URLs. Does not touch training/.
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), SITE = "https://qhseexpert.com", SLUG = "free-hse-courses";
const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const LP = { en: "/", az: "/az/", ru: "/ru/" }, PX = { en: "", az: "/az", ru: "/ru" };
const docSlug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const iso = d => { const m = String(d).match(/(\d+)\s*h(?:\s*(\d+)\s*min)?/); return m ? `PT${m[1]}H${m[2] ? m[2] + "M" : ""}` : undefined; };

const GROUPS = [
  { id: "risk", slugs: ["permit-to-work", "confined-space-entry", "hot-work-fire-prevention", "work-at-height", "lifting-operations-rigging", "electrical-safety-loto", "excavation-trenching", "dropped-objects-prevention"] },
  { id: "health", slugs: ["h2s-awareness", "hazardous-substances-ghs-sds", "manual-handling"] },
  { id: "sys", slugs: ["hazard-identification-risk-assessment", "incident-investigation-root-cause-analysis"] },
  { id: "qa", slugs: ["internal-audit-iso-19011", "ncr-capa-corrective-action", "inspection-test-plans-itp", "calibration-measuring-equipment"] },
];
// matching templates in the document library (only codes that exist in DOCS are shown)
const DOCMAP = {
  "permit-to-work": ["HSE-HF-07-01", "HSE-HP-07"], "confined-space-entry": ["HSE-HWI-09"], "hot-work-fire-prevention": ["HSE-HF-07-02", "HSE-HWI-01"],
  "work-at-height": ["HSE-HF-07-03", "HSE-HWI-02"], "lifting-operations-rigging": ["HSE-HF-07-06", "HSE-HWI-04"], "electrical-safety-loto": ["HSE-HF-07-04", "HSE-HWI-03"],
  "excavation-trenching": ["HSE-HF-07-05", "HSE-HWI-14"], "hazardous-substances-ghs-sds": ["HSE-HWI-05"], "manual-handling": ["HSE-HWI-10"],
  "hazard-identification-risk-assessment": ["HSE-HP-01", "HSE-HF-01-02"], "incident-investigation-root-cause-analysis": ["HSE-HF-10-01", "HSE-HF-10-02"],
  "internal-audit-iso-19011": ["QMS-QP-04", "QMS-CL-04-01"], "ncr-capa-corrective-action": ["QMS-F-03-01", "QMS-QP-03"], "inspection-test-plans-itp": ["QAQC-ITP-01"],
  "calibration-measuring-equipment": ["QAQC-F-13-01", "QAQC-F-13-02"],
};
const ROLES = [
  ["sup", ["hazard-identification-risk-assessment", "permit-to-work", "work-at-height", "lifting-operations-rigging", "excavation-trenching"]],
  ["ptw", ["permit-to-work", "electrical-safety-loto", "confined-space-entry", "hot-work-fire-prevention", "h2s-awareness"]],
  ["hse", ["hazard-identification-risk-assessment", "incident-investigation-root-cause-analysis", "permit-to-work", "hazardous-substances-ghs-sds", "internal-audit-iso-19011"]],
  ["qc", ["inspection-test-plans-itp", "ncr-capa-corrective-action", "calibration-measuring-equipment"]],
  ["aud", ["internal-audit-iso-19011", "ncr-capa-corrective-action", "hazard-identification-risk-assessment"]],
  ["lift", ["lifting-operations-rigging", "dropped-objects-prevention", "work-at-height"]],
  ["elec", ["electrical-safety-loto", "permit-to-work", "work-at-height"]],
  ["new", ["hazard-identification-risk-assessment", "manual-handling", "hazardous-substances-ghs-sds", "dropped-objects-prevention"]],
];

const L = {
  en: {
    title: n => `Free HSE Courses Online | Optional Certificate $20`,
    desc: n => `${n} free HSE and QA/QC courses with free exams. Optional QR-verifiable QHSE Expert Certificate of Completion: $20. Not an accredited qualification.`,
    kick: "Online training · free courses and exams", h1: "Free HSE courses; optional Certificate of Completion",
    lead: n => `${n} self-study courses on high-risk work, health hazards, risk assessment and quality control. Every course and its exam are free and need no registration. If you pass, you can register a numbered certificate ($20) that an employer can check online.`,
    by: "Prepared by the QHSE Expert team.",
    start: "Start a course", share: "Share on LinkedIn", team: "Train your team",
    howH: "How the free course and certificate work",
    steps: [["Study", "Open any course and go through the slides. Free, no registration."], ["Pass the exam", "20 questions, 30 minutes, pass mark 80%, two attempts. Free."], ["See your certificate", "A preview with a “Not registered” watermark appears at once. It cannot be printed."], ["Register it", "Registration fee $20: after payment you receive the official PDF certificate and the number becomes verifiable online."]],
    catH: "Course catalogue",
    catP: "Every course is available in English, Azerbaijani and Russian. Each one ends with a 20-question exam drawn from a larger question bank, so two people rarely get the same paper.",
    groups: { risk: "High-risk work and permits", health: "Health hazards", sys: "Risk assessment and investigation", qa: "Quality, QA/QC and audit", other: "Other courses" },
    meta: (c) => `${c.code} · ${c.duration} · ${c.slides} slides · ${c.questions} questions in the bank`,
    open: "Open course →", tpl: "Matching templates:",
    roleH: "Which course for which job",
    roleP: "Not sure where to start? Use this table as a first plan. It is not a legal training matrix — your employer's training needs analysis decides what you must complete.",
    roleTh: ["Role", "Suggested courses (in order)"],
    roles: { sup: "Site supervisor / foreman", ptw: "Permit issuer or area authority", hse: "HSE officer or advisor", qc: "QA/QC inspector", aud: "Internal auditor (ISO 9001 / 45001)", lift: "Rigger, banksman, crane crew", elec: "Electrician or instrument technician", new: "New starter on an industrial site" },
    isH: "What these courses are — and what they are not",
    is: ["They are knowledge courses built from real site practice and international good practice (ISO 45001, ISO 9001, ISO 19011, GHS, CSB lessons and similar sources).", "They are a fast, free way to prepare for a new role, refresh before a site induction, or show an employer that you have studied a topic and passed a test.", "They are not an accredited qualification such as NEBOSH, IOSH or an OPITO/GWO course, and they do not replace practical training, a competence assessment or the site-specific training that your employer and local law require.", "The certificate states the course, your result, the date and a unique number. Anyone can check that number on the verification page."],
    tipsH: "How to pass the exam the first time",
    tips: ["Go through every slide once without hurrying; most questions test the key rule on a slide, not trivia.", "Write down the numbers that matter (gas limits, distances, inspection intervals, sling angles) — they often appear in questions.", "Take the exam the same day while the course is fresh. You have 30 minutes for 20 questions, so read each option fully.", "If you fail the first attempt, review the slides on the topics you missed before using the second attempt."],
    coH: "For companies: use the courses with your team",
    co: "Many contractors use free online modules as pre-reading before a toolbox talk or classroom session, and keep the certificates in the training records. QHSE Expert can also deliver the same topics as live training for your crew, with attendance records, and supply the matching procedures, permits and checklists.",
    coBtn: "Ask about team training", kitsBtn: "See template kits", docsBtn: "Browse the document library",
    docH: "Need the documents that support your training?", docP: "Use the QHSE Expert AI Document Generator to prepare structured drafts of risk assessments, JSA/JHA, method statements, toolbox talks and other HSE documents. Every output must be checked and approved by a competent person before use.", docBtn: "Explore the AI QHSE Document Generator",
    faqH: "Frequently asked questions",
    faq: [["Are the courses really free?", "Yes. Studying, the exam and the result are free with no registration. You pay only if you want the registered PDF certificate ($20)."], ["Is the certificate accredited?", "No. It is a numbered QHSE Expert certificate of completion that employers can verify online. It is not a NEBOSH, IOSH or other awarding-body qualification."], ["What language are the courses in?", "English, Azerbaijani and Russian. Choose the language at the top of the course."], ["How many attempts do I have?", "Two attempts per course. The pass mark is 80%."], ["How does an employer check my certificate?", "They enter the certificate number on the verification page at qhseexpert.com/verify/."]],
    verify: "Verify a certificate", rel: [["/hse-training-baku/", "HSE training in Baku"], ["/iso-45001-documents/", "ISO 45001 and ISO 14001 HSE documents"], ["/guides/", "Practical HSE guides"]],
    home: "Home", contact: "Contact us",
  },
  az: {
    title: n => `Pulsuz onlayn SƏTƏM kursları | Sertifikat 20 $ | QHSE Expert`,
    desc: n => `${n} pulsuz SƏTƏM və QA/QC kursu, pulsuz imtahan. QR-kodlu QHSE Expert Tamamlama Sertifikatı istəyə görə 20 $. Akkreditə olunmuş ixtisas deyil.`,
    kick: "Onlayn təlim · pulsuz kurslar və imtahanlar", h1: "Pulsuz SƏTƏM kursları; Tamamlama Sertifikatı istəyə görə",
    lead: n => `Yüksək riskli işlər, sağlamlıq təhlükələri, risklərin qiymətləndirilməsi və keyfiyyətə nəzarət üzrə ${n} müstəqil öyrənmə kursu. Hər kurs və imtahan pulsuzdur, qeydiyyat tələb olunmur. İmtahandan keçsəniz, işəgötürənin onlayn yoxlaya biləcəyi nömrəli sertifikatı (20 $) qeydiyyatdan keçirə bilərsiniz.`,
    by: "Hazırlayan: QHSE Expert komandası.",
    start: "Kursa başlayın", share: "LinkedIn-də paylaşın", team: "Komandanızı öyrədin",
    howH: "Pulsuz kurs və sertifikat necə işləyir",
    steps: [["Öyrənin", "İstənilən kursu açın və slaydlara baxın. Pulsuz, qeydiyyatsız."], ["İmtahan verin", "20 sual, 30 dəqiqə, keçid balı 80%, iki cəhd. Pulsuz."], ["Sertifikata baxın", "“Qeydiyyatdan keçməyib” su nişanlı nümunə dərhal görünür. Çap etmək olmur."], ["Qeydiyyatdan keçirin", "Qeydiyyat haqqı 20 $: ödənişdən sonra rəsmi PDF sertifikat alırsınız və nömrə onlayn yoxlanılır."]],
    catH: "Kurs kataloqu",
    catP: "Bütün kurslar ingilis, Azərbaycan və rus dillərində var. Hər kurs böyük sual bazasından seçilən 20 suallıq imtahanla bitir, ona görə iki nəfərə nadir hallarda eyni variant düşür.",
    groups: { risk: "Yüksək riskli işlər və iş icazələri", health: "Sağlamlıq təhlükələri", sys: "Risklərin qiymətləndirilməsi və araşdırma", qa: "Keyfiyyət, QA/QC və audit", other: "Digər kurslar" },
    meta: (c) => `${c.code} · ${c.duration.replace("h", "saat").replace("min", "dəq")} · ${c.slides} slayd · bazada ${c.questions} sual`,
    open: "Kursu açın →", tpl: "Uyğun şablonlar:",
    roleH: "Hansı vəzifə üçün hansı kurs",
    roleP: "Haradan başlayacağınızı bilmirsiniz? Bu cədvəldən ilkin plan kimi istifadə edin. Bu, hüquqi təlim matrisi deyil — nəyi keçməli olduğunuzu işəgötürənin təlim ehtiyaclarının təhlili müəyyən edir.",
    roleTh: ["Vəzifə", "Tövsiyə olunan kurslar (ardıcıllıqla)"],
    roles: { sup: "Sahə nəzarətçisi / usta", ptw: "İş icazəsini verən və ya sahə üzrə səlahiyyətli şəxs", hse: "SƏTƏM mütəxəssisi və ya məsləhətçisi", qc: "QA/QC inspektoru", aud: "Daxili auditor (ISO 9001 / 45001)", lift: "Stropalçı, siqnalçı, kran briqadası", elec: "Elektrik və ya cihaz texniki", new: "Sənaye obyektində yeni işçi" },
    isH: "Bu kurslar nədir və nə deyil",
    is: ["Bunlar real sahə təcrübəsi və beynəlxalq yaxşı təcrübə (ISO 45001, ISO 9001, ISO 19011, GHS, CSB dərsləri və s.) əsasında hazırlanmış bilik kurslarıdır.", "Yeni vəzifəyə hazırlaşmaq, obyektə giriş təlimatından əvvəl bilikləri təzələmək və ya işəgötürənə mövzunu öyrəndiyinizi və testdən keçdiyinizi göstərmək üçün sürətli və pulsuz yoldur.", "Bunlar NEBOSH, IOSH və ya OPITO/GWO kimi akkreditə olunmuş ixtisas deyil və işəgötürənin və qanunvericiliyin tələb etdiyi praktik təlimi, səriştənin qiymətləndirilməsini və ya obyektə xas təlimi əvəz etmir.", "Sertifikatda kurs, nəticəniz, tarix və unikal nömrə göstərilir. Hər kəs bu nömrəni yoxlama səhifəsində yoxlaya bilər."],
    tipsH: "İmtahandan ilk dəfədən necə keçmək olar",
    tips: ["Hər slayda tələsmədən bir dəfə baxın; sualların çoxu slayddakı əsas qaydanı yoxlayır, xırda detalları yox.", "Vacib rəqəmləri yazın (qaz həddləri, məsafələr, yoxlama intervalları, strop bucaqları) — onlar tez-tez suallarda olur.", "İmtahanı kurs yaddaşınızda təzə ikən həmin gün verin. 20 suala 30 dəqiqə var, hər variantı tam oxuyun.", "Birinci cəhddə keçməsəniz, ikinci cəhddən əvvəl səhv etdiyiniz mövzuların slaydlarını təkrar edin."],
    coH: "Şirkətlər üçün: kurslardan komandanızla istifadə edin",
    co: "Bir çox podratçılar pulsuz onlayn modullardan təlimat (toolbox talk) və ya sinif məşğələsindən əvvəl ilkin oxu materialı kimi istifadə edir və sertifikatları təlim qeydlərində saxlayır. QHSE Expert eyni mövzuları briqadanız üçün iştirak qeydləri ilə canlı təlim kimi də keçirə və uyğun prosedurları, iş icazələrini və yoxlama siyahılarını təqdim edə bilər.",
    coBtn: "Komanda təlimi haqqında soruşun", kitsBtn: "Şablon dəstlərinə baxın", docsBtn: "Sənəd kitabxanası",
    docH: "Təliminizi dəstəkləyən sənədlər lazımdır?", docP: "Risk qiymətləndirməsi, JSA/JHA, iş metodları, toolbox talk və digər HSE sənədlərinin strukturlaşdırılmış layihələrini QHSE Expert AI Sənəd Generatoru ilə hazırlayın. İstifadədən əvvəl hər bir nəticə səriştəli şəxs tərəfindən yoxlanmalı və təsdiqlənməlidir.", docBtn: "AI SƏTƏM sənəd generatoruna baxın",
    faqH: "Tez-tez verilən suallar",
    faq: [["Kurslar həqiqətən pulsuzdur?", "Bəli. Öyrənmə, imtahan və nəticə pulsuzdur, qeydiyyat tələb olunmur. Yalnız qeydiyyatlı PDF sertifikat istəsəniz ödəyirsiniz (20 $)."], ["Sertifikat akkreditə olunub?", "Xeyr. Bu, işəgötürənlərin onlayn yoxlaya biləcəyi nömrəli QHSE Expert kurs bitirmə sertifikatıdır. NEBOSH, IOSH və ya digər təşkilatın ixtisası deyil."], ["Kurslar hansı dildədir?", "İngilis, Azərbaycan və rus dillərində. Dil kurs səhifəsinin yuxarısında seçilir."], ["Neçə cəhd var?", "Hər kurs üçün iki cəhd. Keçid balı 80%."], ["İşəgötürən sertifikatı necə yoxlayır?", "Sertifikat nömrəsini qhseexpert.com/verify/ yoxlama səhifəsinə daxil edir."]],
    verify: "Sertifikatı yoxlayın", rel: [["/az/hse-training-baku/", "Bakıda SƏTƏM təlimləri"], ["/az/iso-45001-documents/", "ISO 45001 və ISO 14001 SƏTƏM sənədləri"], ["/az/guides/", "SƏTƏM bələdçiləri"]],
    home: "Ana səhifə", contact: "Əlaqə",
  },
  ru: {
    title: n => `Бесплатные онлайн-курсы HSE с сертификатом | QHSE Expert`,
    desc: n => `${n} бесплатных курсов HSE и QA/QC с бесплатными экзаменами. QR-сертификат об окончании от QHSE Expert по желанию — $20; не аккредитован.`,
    kick: "Онлайн-обучение · бесплатные курсы и экзамены", h1: "Бесплатные курсы HSE; сертификат об окончании по желанию",
    lead: n => `${n} курсов для самостоятельного изучения: работы повышенной опасности, вредные факторы, оценка рисков и контроль качества. Каждый курс и экзамен бесплатны и не требуют регистрации. Если вы сдали экзамен, можно зарегистрировать номерной сертификат (20 $), который работодатель проверит онлайн.`,
    by: "Автор: команда QHSE Expert.",
    start: "Начать курс", share: "Поделиться в LinkedIn", team: "Обучить команду",
    howH: "Как работают бесплатный курс и сертификат",
    steps: [["Изучите", "Откройте любой курс и пройдите слайды. Бесплатно, без регистрации."], ["Сдайте экзамен", "20 вопросов, 30 минут, проходной балл 80%, две попытки. Бесплатно."], ["Посмотрите сертификат", "Сразу появляется образец с водяным знаком «Не зарегистрирован». Распечатать его нельзя."], ["Зарегистрируйте", "Регистрация — 20 $: после оплаты вы получите официальный PDF-сертификат, а номер можно будет проверить онлайн."]],
    catH: "Каталог курсов",
    catP: "Все курсы доступны на английском, азербайджанском и русском языках. Каждый заканчивается экзаменом из 20 вопросов, выбранных из большого банка, поэтому двум людям редко попадается одинаковый вариант.",
    groups: { risk: "Работы повышенной опасности и наряды-допуски", health: "Вредные факторы и здоровье", sys: "Оценка рисков и расследование", qa: "Качество, QA/QC и аудит", other: "Другие курсы" },
    meta: (c) => `${c.code} · ${c.duration.replace("h", "ч").replace("min", "мин")} · ${c.slides} слайдов · ${c.questions} вопросов в банке`,
    open: "Открыть курс →", tpl: "Подходящие шаблоны:",
    roleH: "Какой курс для какой должности",
    roleP: "Не знаете, с чего начать? Используйте таблицу как первый план. Это не юридическая матрица обучения — что именно вы обязаны пройти, определяет анализ потребностей в обучении у работодателя.",
    roleTh: ["Должность", "Рекомендуемые курсы (по порядку)"],
    roles: { sup: "Мастер / супервайзер участка", ptw: "Выдающий наряд-допуск или ответственный за участок", hse: "Специалист или консультант HSE", qc: "Инспектор QA/QC", aud: "Внутренний аудитор (ISO 9001 / 45001)", lift: "Стропальщик, сигнальщик, крановая бригада", elec: "Электрик или приборист", new: "Новый работник на промышленном объекте" },
    isH: "Чем эти курсы являются — и чем не являются",
    is: ["Это обучающие курсы, основанные на реальной практике на объектах и международной практике (ISO 45001, ISO 9001, ISO 19011, GHS, уроки CSB и др.).", "Это быстрый бесплатный способ подготовиться к новой должности, освежить знания перед вводным инструктажем или показать работодателю, что вы изучили тему и сдали тест.", "Это не аккредитованная квалификация вроде NEBOSH, IOSH или курсов OPITO/GWO, и они не заменяют практическое обучение, оценку компетентности или инструктажи на объекте, которых требуют работодатель и законодательство.", "В сертификате указаны курс, ваш результат, дата и уникальный номер. Любой может проверить номер на странице проверки."],
    tipsH: "Как сдать экзамен с первого раза",
    tips: ["Пройдите каждый слайд один раз без спешки: большинство вопросов проверяют главное правило слайда, а не мелочи.", "Выписывайте важные цифры (пределы по газу, расстояния, интервалы осмотров, углы строп) — они часто встречаются в вопросах.", "Сдавайте экзамен в тот же день, пока материал свежий. На 20 вопросов 30 минут — читайте каждый вариант полностью.", "Если первая попытка не удалась, повторите слайды по темам с ошибками перед второй попыткой."],
    coH: "Для компаний: используйте курсы с вашей командой",
    co: "Многие подрядчики используют бесплатные онлайн-модули как предварительное чтение перед toolbox talk или занятием в классе и хранят сертификаты в записях об обучении. QHSE Expert также может провести те же темы как очное обучение для вашей бригады с ведомостью посещения и предоставить соответствующие процедуры, наряды-допуски и чек-листы.",
    coBtn: "Спросить об обучении команды", kitsBtn: "Комплекты шаблонов", docsBtn: "Библиотека документов",
    docH: "Нужны документы, дополняющие обучение?", docP: "Подготовьте структурированные проекты оценок рисков, JSA/JHA, методов работ, toolbox talk и других документов HSE с помощью AI-генератора QHSE Expert. Перед применением каждый результат должен быть проверен и утверждён компетентным специалистом.", docBtn: "Открыть AI-генератор документов QHSE",
    faqH: "Частые вопросы",
    faq: [["Курсы действительно бесплатные?", "Да. Обучение, экзамен и результат бесплатны и без регистрации. Платить нужно, только если вам нужен зарегистрированный PDF-сертификат (20 $)."], ["Сертификат аккредитован?", "Нет. Это номерной сертификат QHSE Expert о прохождении курса, который работодатель может проверить онлайн. Это не квалификация NEBOSH, IOSH или другой организации."], ["На каком языке курсы?", "На английском, азербайджанском и русском. Язык выбирается вверху страницы курса."], ["Сколько попыток?", "Две попытки на курс. Проходной балл 80%."], ["Как работодатель проверит сертификат?", "Введёт номер сертификата на странице проверки qhseexpert.com/verify/."]],
    verify: "Проверить сертификат", rel: [["/ru/hse-training-baku/", "Обучение по охране труда в Баку"], ["/ru/iso-45001-documents/", "Документы по охране труда ISO 45001"], ["/ru/guides/", "Руководства по HSE"]],
    home: "Главная", contact: "Связаться",
  },
};
const STYLE = `<style>.rl{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px;margin:10px 0}.rc{background:#fff;border:1px solid var(--line);border-radius:16px;padding:12px 12px 8px}.rc h3{font-size:14px;margin:0 0 8px;color:#0f1b2a}.rc ol{list-style:none;counter-reset:n;margin:0;padding:0;display:flex;flex-direction:column;gap:7px}.rc li{counter-increment:n;margin:0;display:flex;align-items:center;gap:8px}.rc li::before{content:counter(n);flex:none;width:22px;height:22px;border-radius:50%;background:#0f1b2a;color:#fff;font:700 12px/22px Manrope,Arial,sans-serif;text-align:center}.cbtn.sm{flex:1;justify-content:flex-start;text-align:left;min-height:44px;padding:6px 12px;font-size:13px;border-radius:11px;box-shadow:0 3px 0 #aab8c8,0 6px 10px rgba(11,12,14,.1);margin:0}.cbtn{display:flex;align-items:center;justify-content:center;text-align:center;min-height:58px;padding:12px 16px;border-radius:14px;border:1px solid #c9d3de;background:linear-gradient(180deg,#fff 0%,#eaf0f6 100%);color:#0f1b2a!important;font-weight:700;font-size:15.5px;line-height:1.25;text-decoration:none!important;box-shadow:0 4px 0 #aab8c8,0 9px 16px rgba(11,12,14,.12);transition:transform .12s ease,box-shadow .12s ease;margin-bottom:4px}.cbtn:hover{transform:translateY(-2px);box-shadow:0 6px 0 #aab8c8,0 14px 20px rgba(11,12,14,.14)}.cbtn:active{transform:translateY(3px);box-shadow:0 1px 0 #aab8c8,0 3px 6px rgba(11,12,14,.12)}.cbtn:focus-visible{outline:3px solid #22B38F;outline-offset:3px}main{max-width:960px}.cg{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:16px 14px;margin:12px 0 12px}.cg .card{margin:0}.cg h3{font-size:17px;margin:4px 0 6px}.cg p{font-size:14.5px;margin:6px 0}.cg small{color:var(--mute);font-size:13px}.tw{overflow-x:auto}table.rt{border-collapse:collapse;width:100%;font-size:15px;background:#fff}table.rt th,table.rt td{border:1px solid var(--line);padding:9px 11px;text-align:left;vertical-align:top}table.rt th{background:#ECE9E2}ol.hc li,ul.ck li{margin:6px 0}@media(max-width:700px){.top a,.top span a,p.meta a,main p>a:only-child,header a,nav a,.cg a,footer a,table.rt a,li>a,.btn{display:inline-flex;align-items:center;justify-content:center;min-height:44px;min-width:44px;padding-block:8px;box-sizing:border-box}.cg .card a{justify-content:flex-start}header .w{gap:2px 6px}.top .w{flex-wrap:wrap;gap:2px 4px}.top span a{padding-inline:8px}}</style>`;

module.exports = function build(DOCS) {
  let courses = [];
  try { courses = JSON.parse(fs.readFileSync(path.join(ROOT, "training", "courses.json"), "utf8")).filter(c => c.status === "Approved" && !c.pro); } catch (e) { return []; }
  if (!courses.length) return [];
  const by = Object.fromEntries(courses.map(c => [c.slug, c]));
  const docs = Object.fromEntries((DOCS || []).map(d => [d.code, d]));
  const used = new Set(GROUPS.flatMap(g => g.slugs));
  const groups = GROUPS.map(g => ({ id: g.id, list: g.slugs.filter(s => by[s]).map(s => by[s]) })).concat([{ id: "other", list: courses.filter(c => !used.has(c.slug)) }]).filter(g => g.list.length);
  const n = courses.length, rel = `/${SLUG}/`, urls = [];
  const hre = ["en", "az", "ru"].map(l => `<link rel="alternate" hreflang="${l}" href="${SITE}${PX[l]}${rel}">`).join("") + `<link rel="alternate" hreflang="x-default" href="${SITE}${rel}">`;
  for (const lang of ["en", "az", "ru"]) {
    const t = L[lang], url = SITE + PX[lang] + rel, p = PX[lang];
    const ld = [
      { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: t.home, item: SITE + LP[lang] }, { "@type": "ListItem", position: 2, name: t.h1, item: url }] },
      { "@context": "https://schema.org", "@type": "ItemList", name: t.h1, url, numberOfItems: n, itemListElement: courses.map((c, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE}/training/${c.slug}/`,
        item: { "@type": "Course", name: c.title, courseCode: c.code, description: c.summary, url: `${SITE}/training/${c.slug}/`, inLanguage: ["en", "az", "ru"], isAccessibleForFree: true, provider: { "@type": "Organization", name: "QHSE Expert", url: SITE + "/" },
          hasCourseInstance: { "@type": "CourseInstance", courseMode: "online", ...(iso(c.duration) ? { courseWorkload: iso(c.duration) } : {}) } } })) },
      { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: t.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    ];
    const href = c => `/training/${c.slug}/${lang === "en" ? "" : lang + "/"}`, name = c => c["title_" + lang] || c.title;
    const card = c => `<a class="cbtn" href="${href(c)}">${esc(name(c))}</a>`;
    const share = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url + "?utm_source=linkedin&utm_medium=share&utm_campaign=free-courses")}`;
    const body = `<p class="meta" style="font-size:14px"><a href="${LP[lang]}">${esc(t.home)}</a> › ${esc(t.h1)}</p><span class="kick">${esc(t.kick)}</span><h1>${esc(t.h1)}</h1><p class="lead">${esc(t.lead(n))}</p><p class="meta">${esc(t.by)}</p>
<p><a class="btn dark" href="#catalogue">${esc(t.start)}</a><a class="btn" href="${share}" target="_blank" rel="noopener">${esc(t.share)}</a><a class="btn" href="mailto:info@qhseexpert.com?subject=${encodeURIComponent("QHSE Expert: " + t.team)}">${esc(t.team)}</a></p>
<h2>${esc(t.howH)}</h2><ol class="hc">${t.steps.map(([h, d]) => `<li><b>${esc(h)}.</b> ${esc(d)}</li>`).join("")}</ol><p><a href="/verify/">${esc(t.verify)} →</a></p>
<h2 id="catalogue">${esc(t.catH)}</h2><p>${esc(t.catP)}</p>
${groups.map(g => `<h3 style="margin-top:28px">${esc(t.groups[g.id])} (${g.list.length})</h3><div class="cg">${g.list.map(card).join("")}</div>`).join("\n")}
<h2>${esc(t.roleH)}</h2><p>${esc(t.roleP)}</p><div class="rl">${ROLES.map(([r, ss]) => { const ok = ss.filter(s => by[s]); return ok.length ? `<div class="rc"><h3>${esc(t.roles[r])}</h3><ol>${ok.map(s => `<li><a class="cbtn sm" href="${href(by[s])}">${esc(name(by[s]))}</a></li>`).join("")}</ol></div>` : ""; }).join("")}</div>
<h2>${esc(t.isH)}</h2><ul class="ck">${t.is.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
<h2>${esc(t.tipsH)}</h2><ol class="hc">${t.tips.map(x => `<li>${esc(x)}</li>`).join("")}</ol>
<h2>${esc(t.coH)}</h2><p>${esc(t.co)}</p><p><a class="btn dark" href="mailto:info@qhseexpert.com?subject=${encodeURIComponent("QHSE Expert: " + t.coBtn)}">${esc(t.coBtn)}</a><a class="btn" href="${LP[lang]}#kits">${esc(t.kitsBtn)}</a><a class="btn" href="${p}/documents/">${esc(t.docsBtn)}</a></p>
<section class="card" aria-labelledby="document-tools-heading"><h2 id="document-tools-heading">${esc(t.docH)}</h2><p>${esc(t.docP)}</p><p><a class="btn dark" href="/ai/">${esc(t.docBtn)} ↗</a></p></section>
<h2>${esc(t.faqH)}</h2>${t.faq.map(([q, a]) => `<div class="card" style="margin:10px 0"><h3>${esc(q)}</h3><p>${esc(a)}</p></div>`).join("")}
<ul>${t.rel.map(([h, x]) => `<li><a href="${h}">${esc(x)}</a></li>`).join("")}</ul>
<div class="cta"><p>QHSE Expert · info@qhseexpert.com</p><a class="btn" href="${LP[lang]}#contact">${esc(t.contact)}</a></div>`;
    const html = `<!DOCTYPE html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(t.title(n))}</title><meta name="description" content="${esc(t.desc(n))}"><link rel="canonical" href="${url}">${hre}
<meta property="og:type" content="website"><meta property="og:title" content="${esc(t.title(n))}"><meta property="og:description" content="${esc(t.desc(n))}"><meta property="og:url" content="${url}"><meta property="og:image" content="${SITE}/thumb.png"><meta property="og:site_name" content="QHSE Expert"><meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Unbounded:wght@500;600;700&family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/portal.css?v=5">${STYLE}<script data-goatcounter="https://qhseexpert.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script><script defer src="/assets/track.js"></script><script src="/assets/visits.js"></script><script type="application/ld+json">${JSON.stringify(ld)}</script></head>
<body>
<div class="top"><div class="w"><b>QHSE Expert</b><a href="${LP[lang]}">${esc(t.home)}</a><a href="${LP[lang]}#training">Training</a><a href="${LP[lang]}#kits">ISO kits</a><a href="${LP[lang]}#contact">${esc(t.contact)}</a><span style="margin-left:auto">${["en", "az", "ru"].map(l => `<a href="${PX[l]}${rel}"${l === lang ? ' style="font-weight:800;color:#fff"' : ""}>${l.toUpperCase()}</a>`).join(" ")}</span></div></div>
<main>${body}</main>
<footer>© QHSE Expert · <a href="${LP[lang]}">qhseexpert.com</a> · info@qhseexpert.com</footer>
</body></html>
`;
    const dir = path.join(ROOT, ...(lang === "en" ? [] : [lang]), SLUG);
    fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, "index.html"), html);
    urls.push({ loc: url });
  }
  // footer link on the three static homepages (idempotent)
  const FL = { en: "Free HSE courses with certificate", az: "Sertifikatlı pulsuz SƏTƏM kursları", ru: "Бесплатные курсы HSE с сертификатом" };
  for (const lang of ["en", "az", "ru"]) {
    const f = path.join(ROOT, ...(lang === "en" ? [] : [lang]), "index.html");
    if (!fs.existsSync(f)) continue;
    let s = fs.readFileSync(f, "utf8"); const href = `${PX[lang]}${rel}`;
    const enLink = `<a href="${rel}">${FL.en}</a>`, link = `<a href="${href}">${FL[lang]}</a>`;
    if (lang !== "en" && s.includes(enLink)) s = s.replace(enLink, link);
    else if (s.includes(`href="${href}"`) || !s.includes('<div class="foot-links seo">')) continue;
    else s = s.replace('<div class="foot-links seo">', `<div class="foot-links seo">${link}`);
    fs.writeFileSync(f, s);
  }
  return urls;
};
