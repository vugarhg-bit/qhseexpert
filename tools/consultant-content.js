// Content of the ISO consultant page (/iso-consultant/, EN/AZ/RU/TR). Used by tools/seo-pages.js.
// Figures and project names must match the "Projects and clients" block of the services page.
const CSS = `<style>.ic-st{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;margin:24px 0}.ic-st div{background:#0B0C0E;color:#C9CCD2;border-radius:18px;padding:18px;font-size:14px;line-height:1.4}.ic-st b{display:block;color:#FF8A57;font:700 32px Unbounded,Manrope,sans-serif;margin-bottom:6px}.ic-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px;margin:14px 0}.ic-g>div{background:#fff;border-radius:18px;padding:18px 20px}.ic-g h3{margin:0 0 8px;font-size:17px}.ic-g p{margin:0;font-size:15px}.ic-s{counter-reset:s;list-style:none;padding:0}.ic-s li{counter-increment:s;background:#fff;border-radius:18px;padding:16px 20px 16px 68px;margin:10px 0;position:relative}.ic-s li:before{content:counter(s);position:absolute;left:18px;top:16px;width:34px;height:34px;border-radius:50%;background:#FF5B1F;color:#0B0C0E;font-weight:800;display:grid;place-items:center}.ic-s b{display:block}.ic-s em{display:block;font-style:normal;font-size:14px;margin-top:6px;color:#8a3a12}.ic-me{display:flex;gap:32px;align-items:center;flex-wrap:wrap;margin:28px 0;padding:28px;border-radius:24px;background:linear-gradient(150deg,#17191F,#0B0C0E);color:#E9E6DF;border:1px solid #8C6D2F;box-shadow:inset 0 0 0 5px #0B0C0E,inset 0 0 0 6px rgba(214,178,94,.45),0 18px 40px -18px rgba(0,0,0,.55)}.ic-me figure{margin:0 auto;width:270px;max-width:100%;padding:9px;border-radius:6px;background:linear-gradient(135deg,#8C6D2F,#F6E3A1 28%,#B8923F 50%,#FBEFC0 72%,#8C6D2F);box-shadow:0 16px 32px rgba(0,0,0,.55)}.ic-me img{display:block;width:100%;height:auto;border:4px solid #0B0C0E;box-sizing:border-box}.ic-me figcaption{background:#0B0C0E;text-align:center;padding:10px 6px;color:#F1DA95;font:600 15px Unbounded,Manrope,sans-serif;line-height:1.5}.ic-me figcaption small{display:block;font:600 10px Manrope,sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#C9B47A}.ic-me>div{flex:1;min-width:230px}.ic-me h2{margin:0 0 6px;color:#F6E3A1!important}.ic-me p{margin:8px 0}.ic-me p b{color:#fff}</style>`;
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const cards = a => `<div class="ic-g">${a.map(([h, t]) => `<div><h3>${esc(h)}</h3><p>${esc(t)}</p></div>`).join("")}</div>`;
const ME = {
  en: ["Vugar Hasanov", "ISO 9001 and ISO 45001 Lead Auditor", "25+ years in quality and HSE on oil and gas, EPC, energy and construction projects, on both the client and the contractor side. You work directly with the person who knows how the audit is run."],
  az: ["Vüqar Həsənov", "ISO 9001 və ISO 45001 Baş Auditoru", "Neft-qaz, EPC, energetika və tikinti layihələrində, həm sifarişçi, həm podratçı tərəfdə 25 ildən artıq keyfiyyət və SƏTƏM təcrübəsi. Auditin necə aparıldığını bilən mütəxəssislə birbaşa işləyirsiniz."],
  ru: ["Вугар Гасанов", "Ведущий аудитор ISO 9001 и ISO 45001", "Более 25 лет в качестве и HSE на проектах нефтегаза, EPC, энергетики и строительства, как на стороне заказчика, так и на стороне подрядчика. Вы работаете напрямую с человеком, который знает, как проходит аудит."],
  tr: ["Vugar Hasanov", "ISO 9001 ve ISO 45001 Baş Tetkikçisi", "Petrol ve gaz, EPC, enerji ve inşaat projelerinde, hem işveren hem yüklenici tarafında 25 yılı aşkın kalite ve İSG deneyimi. Tetkikin nasıl yürütüldüğünü bilen kişiyle doğrudan çalışırsınız."],
};
const me = ([n, r, t]) => `<div class="ic-me"><figure><img src="/assets/vugar-hasanov.jpg" width="720" height="960" alt="${esc(n + ", " + r)}"><figcaption>qhseexpert.com<small>Compliance and Solutions</small></figcaption></figure><div><h2>${esc(n)}</h2><p><b>${esc(r)}</b></p><p>${esc(t)}</p></div></div>`;
function body(d, k) {
  return CSS + `<div class="ic-st">${d.stats.map(([n, t]) => `<div><b>${n}</b>${esc(t)}</div>`).join("")}</div>` + me(ME[k])
    + `<h2>${esc(d.painH)}</h2><p>${esc(d.painP)}</p>${cards(d.pains)}`
    + `<h2>${esc(d.whyH)}</h2>${cards(d.why)}`
    + `<h2>${esc(d.projH)}</h2><p>${esc(d.projP)}</p>${cards(d.proj)}`
    + `<h2>${esc(d.procH)}</h2><ol class="ic-s">${d.steps.map(([h, t, r]) => `<li><b>${esc(h)}</b>${esc(t)}<em>${esc(d.get)}: ${esc(r)}</em></li>`).join("")}</ol>`
    + `<h2>${esc(d.stdH)}</h2>${cards(d.std)}`
    + `<h2>${esc(d.fmtH)}</h2>${cards(d.fmt)}`
    + `<h2>${esc(d.startH)}</h2><p>${esc(d.startP)}</p><ul>${d.start.map(i => `<li>${esc(i)}</li>`).join("")}</ul>`;
}
const L = {
 "en": {
  "title": "ISO Consultant: 9001, 14001, 45001 | Worldwide | QHSE Expert",
  "desc": "ISO 9001, 14001 and 45001 consultancy from a Lead Auditor with 25+ years of experience. Azerbaijan, Turkey and worldwide: from gap analysis to certification.",
  "home": "Home",
  "wa": "Discuss your project",
  "kick": "Azerbaijan · Turkey · Worldwide",
  "h1": "ISO 9001, 14001 and 45001 consultancy that stands up to the audit",
  "lead": "We build management systems that pass certification and keep working afterwards: written around your real processes, understood by your people and ready for your client's questions. Led by an ISO 9001 and ISO 45001 Lead Auditor.",
  "content": {
   "stats": [
    [
     "25+",
     "years in quality and HSE"
    ],
    [
     "35",
     "clients"
    ],
    [
     "11",
     "management systems built from scratch"
    ],
    [
     "13",
     "audits"
    ]
   ],
   "painH": "Why companies struggle with certification",
   "painP": "A certificate is rarely lost over one missing form. The usual problem is a system that exists on paper only.",
   "pains": [
    [
     "Copied documents",
     "Procedures taken from another company describe work you do not do. Auditors see it in the first interviews."
    ],
    [
     "No evidence",
     "The procedure says one thing, but there are no records to show it happens."
    ],
    [
     "People are not involved",
     "Only one person knows the system. Site teams cannot explain their own risks and controls."
    ],
    [
     "Deadline pressure",
     "A tender or a client asks for certification, and nobody knows where to start."
    ]
   ],
   "whyH": "Why QHSE Expert",
   "why": [
    [
     "An auditor's view from day one",
     "The work is led by a Lead Auditor, so the system is prepared the way it will be examined."
    ],
    [
     "Both sides of the table",
     "Experience on client and contractor side of oil and gas, EPC, energy and construction projects."
    ],
    [
     "Diagnosis before conclusions",
     "We first review your existing system and records, then decide what to keep, fix or build. You do not pay to rewrite what already works."
    ],
    [
     "Built for your company",
     "Documents follow your processes, roles and risks, with your team involved."
    ],
    [
     "Tender-ready",
     "HSE plans, risk assessments, method statements, ITPs and pre-qualification packages from the same team."
    ],
    [
     "Three working languages",
     "English, Azerbaijani and Russian."
    ]
   ],
   "projH": "Selected experience",
   "projP": "In most of the companies we certified from scratch there was almost no documentation or management system at the start.",
   "proj": [
    [
     "Certification from scratch, Azerbaijan",
     "Cross-Caspian Oil and Gas, Edelweiss Logistics, Retems, Voltage Energy, Hazar Deniz Service, Predsol MMC and others: full documentation package, audit defended, certificate issued."
    ],
    [
     "Worley, Oman",
     "Built a full Permit to Work system with procedures and put it into operation."
    ],
    [
     "SOCAR Petroleum Georgia",
     "Staff training, including Process Safety and Asset Integrity Management."
    ],
    [
     "Eni, Ukraine, and Vikoil",
     "Audits."
    ]
   ],
   "procH": "How we take you to certification",
   "get": "You get",
   "steps": [
    [
     "Gap analysis",
     "Your processes, documents and records are checked against each clause.",
     "a clear list of what is in place and what is missing"
    ],
    [
     "Plan",
     "Scope, priorities, responsibilities and dates are agreed with management.",
     "a realistic implementation plan"
    ],
    [
     "System design",
     "Policy, objectives, procedures, forms, registers and KPIs.",
     "a documented system that matches your work"
    ],
    [
     "Training and launch",
     "Managers and staff learn their roles and start keeping records.",
     "trained people and first evidence"
    ],
    [
     "Internal audit and management review",
     "We test the system before the certification body does.",
     "an audit report and corrective action plan"
    ],
    [
     "Certification audit",
     "We support you during the audit by the accredited body you choose.",
     "help in answering and closing findings"
    ]
   ],
   "stdH": "Standards",
   "std": [
    [
     "ISO 9001",
     "Quality: consistent processes, satisfied customers, fewer rework and complaints."
    ],
    [
     "ISO 14001",
     "Environment: aspects and impacts, legal requirements, waste and emergencies."
    ],
    [
     "ISO 45001",
     "Occupational health and safety: hazards, risk control, incidents and legal compliance."
    ],
    [
     "IMS",
     "One integrated system for all three: one set of documents, one audit programme, less paperwork."
    ]
   ],
   "fmtH": "Choose how we work",
   "fmt": [
    [
     "Turnkey",
     "We lead the whole project, from gap analysis to the certification audit."
    ],
    [
     "Expert support",
     "Your team does the work; we review, train and run the internal audit."
    ],
    [
     "Ready-made kits",
     "Editable ISO templates to adapt yourself, with consulting if you need it."
    ]
   ],
   "startH": "Start with one email",
   "startP": "Send us the following and we will tell you what the next step is:",
   "start": [
    "your activity and number of employees",
    "the standard you need and why (tender, client, own decision)",
    "your target date",
    "what documents you already have"
   ]
  },
  "faq": [
   [
    "Do you issue the certificate?",
    "No. Certificates are issued by accredited certification bodies. This keeps preparation and certification independent: we prepare you and support you during their audit."
   ],
   [
    "How long does implementation take?",
    "It depends on company size, activities and what already exists. The gap analysis gives a realistic plan."
   ],
   [
    "We already have documents. Do we start again?",
    "No. We review them first and keep what works."
   ],
   [
    "Do you work outside Azerbaijan?",
    "Yes, remotely with companies in Turkey and worldwide. Site visits are agreed during planning."
   ]
  ],
  "rel": [
   [
    "/iso-9001-documents/",
    "ISO 9001 documentation templates"
   ],
   [
    "/iso-45001-documents/",
    "ISO 45001 and ISO 14001 HSE templates"
   ],
   [
    "/services/",
    "Projects, tender support and all services"
   ]
  ]
 },
 "ru": {
  "title": "ISO-консультант: 9001, 14001, 45001 | QHSE Expert",
  "desc": "ISO 9001, 14001 и 45001 с ведущим аудитором, 25+ лет опыта. Азербайджан, Турция и весь мир: от анализа разрывов до сертификационного аудита.",
  "home": "Главная",
  "wa": "Обсудить ваш проект",
  "kick": "Азербайджан · Турция · весь мир",
  "h1": "ISO 9001, 14001 и 45001: система, которая выдерживает аудит",
  "lead": "Строим системы менеджмента, которые проходят сертификацию и продолжают работать после неё: под ваши реальные процессы, понятные сотрудникам и готовые к вопросам заказчика. Работу ведёт ведущий аудитор ISO 9001 и ISO 45001.",
  "content": {
   "stats": [
    [
     "25+",
     "лет в качестве и HSE"
    ],
    [
     "35",
     "клиентов"
    ],
    [
     "11",
     "систем менеджмента с нуля"
    ],
    [
     "13",
     "аудитов"
    ]
   ],
   "painH": "Почему сертификация даётся тяжело",
   "painP": "Сертификат редко теряют из-за одной формы. Обычно проблема в том, что система существует только на бумаге.",
   "pains": [
    [
     "Чужие документы",
     "Процедуры, взятые у другой компании, описывают работу, которой у вас нет. Аудитор видит это на первых интервью."
    ],
    [
     "Нет доказательств",
     "В процедуре написано одно, а записей о том, что это делается, нет."
    ],
    [
     "Люди не вовлечены",
     "Систему знает один человек. Работники не могут объяснить свои риски и меры защиты."
    ],
    [
     "Горят сроки",
     "Тендер или заказчик требует сертификат, а с чего начать, неясно."
    ]
   ],
   "whyH": "Почему именно мы",
   "why": [
    [
     "Взгляд аудитора с первого дня",
     "Работу ведёт ведущий аудитор, поэтому система готовится так, как её будут проверять."
    ],
    [
     "Опыт с обеих сторон",
     "Проекты нефтегаза, EPC, энергетики и строительства: и на стороне заказчика, и на стороне подрядчика."
    ],
    [
     "Сначала диагностика, потом выводы",
     "Изучаем действующую систему и записи и решаем, что оставить, исправить или построить. Вы не платите за переписывание того, что уже работает."
    ],
    [
     "Под вашу компанию",
     "Документы повторяют ваши процессы, роли и риски. Команда участвует в работе."
    ],
    [
     "Готовность к тендерам",
     "HSE-планы, оценки рисков, методики работ, ITP и пакеты преквалификации готовит та же команда."
    ],
    [
     "Три рабочих языка",
     "Английский, азербайджанский и русский."
    ]
   ],
   "projH": "Избранный опыт",
   "projP": "В большинстве компаний, сертифицированных с нуля, на старте почти не было документации и системы менеджмента.",
   "proj": [
    [
     "Сертификация с нуля, Азербайджан",
     "Cross-Caspian Oil and Gas, Edelweiss Logistics, Retems, Voltage Energy, Hazar Deniz Service, Predsol MMC и другие: полный пакет документов, аудит защищён, сертификат получен."
    ],
    [
     "Worley, Оман",
     "Построена и запущена полная система Permit to Work с процедурами."
    ],
    [
     "SOCAR Petroleum Georgia",
     "Обучение персонала, включая Process Safety и Asset Integrity Management."
    ],
    [
     "Eni (Украина) и Vikoil",
     "Аудиты."
    ]
   ],
   "procH": "Как мы ведём вас к сертификату",
   "get": "Вы получаете",
   "steps": [
    [
     "Анализ разрывов",
     "Проверяем процессы, документы и записи по каждому пункту стандарта.",
     "понятный список: что есть и чего не хватает"
    ],
    [
     "План",
     "Согласуем с руководством область, приоритеты, ответственных и сроки.",
     "реалистичный план внедрения"
    ],
    [
     "Разработка системы",
     "Политика, цели, процедуры, формы, реестры и KPI.",
     "документированную систему под вашу работу"
    ],
    [
     "Обучение и запуск",
     "Руководители и сотрудники осваивают роли и начинают вести записи.",
     "обученных людей и первые доказательства"
    ],
    [
     "Внутренний аудит и анализ руководства",
     "Проверяем систему раньше, чем это сделает орган по сертификации.",
     "отчёт аудита и план корректирующих действий"
    ],
    [
     "Сертификационный аудит",
     "Сопровождаем аудит выбранного вами аккредитованного органа.",
     "помощь с ответами и закрытием замечаний"
    ]
   ],
   "stdH": "Стандарты",
   "std": [
    [
     "ISO 9001",
     "Качество: стабильные процессы, довольные клиенты, меньше переделок и жалоб."
    ],
    [
     "ISO 14001",
     "Экология: аспекты и воздействия, требования законодательства, отходы и аварийные ситуации."
    ],
    [
     "ISO 45001",
     "Охрана труда: опасности, управление рисками, происшествия и соответствие законам."
    ],
    [
     "IMS",
     "Интегрированная система из трёх стандартов: один комплект документов, одна программа аудитов, меньше бумаг."
    ]
   ],
   "fmtH": "Форматы работы",
   "fmt": [
    [
     "Под ключ",
     "Ведём весь проект от анализа разрывов до сертификационного аудита."
    ],
    [
     "Экспертное сопровождение",
     "Ваша команда делает работу, мы проверяем, обучаем и проводим внутренний аудит."
    ],
    [
     "Готовые комплекты",
     "Редактируемые шаблоны ISO для самостоятельной адаптации, с консультацией при необходимости."
    ]
   ],
   "startH": "Начните с одного письма",
   "startP": "Пришлите нам это, и мы скажем, каким будет следующий шаг:",
   "start": [
    "вид деятельности и число сотрудников",
    "какой стандарт нужен и зачем (тендер, заказчик, своё решение)",
    "желаемый срок",
    "какие документы уже есть"
   ]
  },
  "faq": [
   [
    "Вы выдаёте сертификат?",
    "Нет. Сертификаты выдают аккредитованные органы по сертификации. Так подготовка и сертификация остаются независимыми: мы готовим вас и сопровождаем во время их аудита."
   ],
   [
    "Сколько длится внедрение?",
    "Зависит от размера компании, видов работ и того, что уже есть. Анализ разрывов даёт реалистичный план."
   ],
   [
    "У нас уже есть документы. Начинать заново?",
    "Нет. Сначала изучаем их и сохраняем то, что работает."
   ],
   [
    "Вы работаете за пределами Азербайджана?",
    "Да, дистанционно с компаниями в Турции и по всему миру. Выезды согласуем при планировании."
   ]
  ],
  "rel": [
   [
    "/ru/iso-9001-documents/",
    "Документы и шаблоны ISO 9001"
   ],
   [
    "/ru/iso-45001-documents/",
    "Документы ISO 45001 и ISO 14001"
   ],
   [
    "/ru/services/",
    "Проекты, помощь в тендерах и все услуги"
   ]
  ]
 },
 "az": {
  "title": "ISO məsləhətçisi: 9001, 14001, 45001 | QHSE Expert",
  "desc": "25+ il təcrübəli Baş Auditordan ISO 9001, 14001 və 45001. Azərbaycan, Türkiyə və dünya üzrə: boşluq təhlilindən sertifikatlaşdırma auditinə qədər.",
  "home": "Ana səhifə",
  "wa": "Layihənizi müzakirə edək",
  "kick": "Azərbaycan · Türkiyə · dünya üzrə",
  "h1": "ISO 9001, 14001 və 45001: auditdən keçən idarəetmə sistemi",
  "lead": "Sertifikatlaşdırmadan keçən və sonra da işləyən sistemlər qururuq: real proseslərinizə uyğun, işçilər üçün aydın və sifarişçinin suallarına hazır. İşə ISO 9001 və ISO 45001 Baş Auditoru rəhbərlik edir.",
  "content": {
   "stats": [
    [
     "25+",
     "il keyfiyyət və SƏTƏM təcrübəsi"
    ],
    [
     "35",
     "müştəri"
    ],
    [
     "11",
     "sıfırdan qurulmuş idarəetmə sistemi"
    ],
    [
     "13",
     "audit"
    ]
   ],
   "painH": "Sertifikatlaşdırma niyə çətin olur",
   "painP": "Sertifikat nadir hallarda bir forma çatmadığı üçün alınmır. Adətən problem sistemin yalnız kağız üzərində olmasıdır.",
   "pains": [
    [
     "Köçürülmüş sənədlər",
     "Başqa şirkətdən götürülmüş prosedurlar sizdə olmayan işi təsvir edir. Auditor bunu ilk müsahibələrdə görür."
    ],
    [
     "Sübut yoxdur",
     "Prosedurda bir şey yazılıb, amma onun icra olunduğunu göstərən qeydlər yoxdur."
    ],
    [
     "İşçilər cəlb olunmayıb",
     "Sistemi yalnız bir nəfər bilir. İşçilər öz risklərini və nəzarət tədbirlərini izah edə bilmir."
    ],
    [
     "Vaxt azdır",
     "Tender və ya sifarişçi sertifikat tələb edir, haradan başlamaq isə məlum deyil."
    ]
   ],
   "whyH": "Niyə məhz biz",
   "why": [
    [
     "İlk gündən auditor baxışı",
     "İşə Baş Auditor rəhbərlik edir, sistem yoxlanacağı şəkildə hazırlanır."
    ],
    [
     "Hər iki tərəfdən təcrübə",
     "Neft-qaz, EPC, energetika və tikinti layihələrində həm sifarişçi, həm podratçı tərəfdə."
    ],
    [
     "Əvvəl diaqnostika, sonra nəticə",
     "Mövcud sistemi və qeydləri öyrənir, nəyi saxlamaq, düzəltmək və ya qurmaq lazım olduğunu müəyyən edirik. İşləyən şeyi yenidən yazmağa pul ödəmirsiniz."
    ],
    [
     "Sizin şirkətə uyğun",
     "Sənədlər proseslərinizə, rollara və risklərə uyğundur, komandanız işdə iştirak edir."
    ],
    [
     "Tenderə hazır",
     "SƏTƏM planları, risk qiymətləndirmələri, iş metodları, ITP və prekvalifikasiya paketləri eyni komandadan."
    ],
    [
     "Üç iş dili",
     "İngilis, Azərbaycan və rus dilləri."
    ]
   ],
   "projH": "Seçilmiş təcrübə",
   "projP": "Sıfırdan sertifikatlaşdırdığımız şirkətlərin əksəriyyətində başlanğıcda demək olar ki, sənəd və idarəetmə sistemi yox idi.",
   "proj": [
    [
     "Sıfırdan sertifikatlaşdırma, Azərbaycan",
     "Cross-Caspian Oil and Gas, Edelweiss Logistics, Retems, Voltage Energy, Hazar Deniz Service, Predsol MMC və digərləri: tam sənəd paketi, audit müdafiə olunub, sertifikat alınıb."
    ],
    [
     "Worley, Oman",
     "Prosedurlarla birlikdə tam Permit to Work sistemi qurulub və işə salınıb."
    ],
    [
     "SOCAR Petroleum Georgia",
     "Heyətin təlimi, o cümlədən Process Safety və Asset Integrity Management."
    ],
    [
     "Eni (Ukrayna) və Vikoil",
     "Auditlər."
    ]
   ],
   "procH": "Sertifikata gedən yol",
   "get": "Nəticə",
   "steps": [
    [
     "Boşluq təhlili",
     "Proseslər, sənədlər və qeydlər standartın hər bəndi üzrə yoxlanır.",
     "nəyin olduğu və nəyin çatmadığı barədə aydın siyahı"
    ],
    [
     "Plan",
     "Əhatə dairəsi, prioritetlər, məsul şəxslər və tarixlər rəhbərliklə razılaşdırılır.",
     "real tətbiq planı"
    ],
    [
     "Sistemin hazırlanması",
     "Siyasət, məqsədlər, prosedurlar, formalar, reyestrlər və KPI.",
     "işinizə uyğun sənədləşdirilmiş sistem"
    ],
    [
     "Təlim və tətbiq",
     "Rəhbərlər və işçilər rollarını öyrənir və qeydlər aparmağa başlayır.",
     "təlim keçmiş heyət və ilk sübutlar"
    ],
    [
     "Daxili audit və rəhbərliyin təhlili",
     "Sistemi sertifikatlaşdırma orqanından əvvəl yoxlayırıq.",
     "audit hesabatı və düzəldici tədbirlər planı"
    ],
    [
     "Sertifikatlaşdırma auditi",
     "Seçdiyiniz akkreditə olunmuş orqanın auditində sizə dəstək oluruq.",
     "cavablandırma və uyğunsuzluqların bağlanmasında kömək"
    ]
   ],
   "stdH": "Standartlar",
   "std": [
    [
     "ISO 9001",
     "Keyfiyyət: sabit proseslər, razı müştərilər, az təkrar iş və şikayət."
    ],
    [
     "ISO 14001",
     "Ətraf mühit: aspektlər və təsirlər, qanunvericilik tələbləri, tullantılar və fövqəladə hallar."
    ],
    [
     "ISO 45001",
     "Əməyin təhlükəsizliyi: təhlükələr, risklərin idarə edilməsi, hadisələr və qanuna uyğunluq."
    ],
    [
     "IMS",
     "Üç standart üçün inteqrasiya olunmuş sistem: bir sənəd dəsti, bir audit proqramı, az kağız işi."
    ]
   ],
   "fmtH": "İş formatı seçin",
   "fmt": [
    [
     "Açar təslim",
     "Boşluq təhlilindən sertifikatlaşdırma auditinə qədər bütün layihəni aparırıq."
    ],
    [
     "Ekspert dəstəyi",
     "İşi komandanız görür, biz yoxlayır, öyrədir və daxili audit keçiririk."
    ],
    [
     "Hazır dəstlər",
     "Özünüz uyğunlaşdırmaq üçün redaktə olunan ISO şablonları, lazım olsa məsləhətlə."
    ]
   ],
   "startH": "Bir məktubla başlayın",
   "startP": "Bunları göndərin, növbəti addımı deyək:",
   "start": [
    "fəaliyyət sahəsi və işçilərin sayı",
    "hansı standart və nə üçün lazımdır (tender, sifarişçi, öz qərarınız)",
    "istədiyiniz tarix",
    "hansı sənədləriniz artıq var"
   ]
  },
  "faq": [
   [
    "Sertifikatı siz verirsiniz?",
    "Xeyr. Sertifikatı akkreditə olunmuş orqanlar verir. Beləliklə hazırlıq və sertifikatlaşdırma müstəqil qalır: biz sizi hazırlayır və auditdə dəstək oluruq."
   ],
   [
    "Tətbiq nə qədər vaxt aparır?",
    "Şirkətin ölçüsündən, fəaliyyətindən və mövcud vəziyyətdən asılıdır. Boşluq təhlili real plan verir."
   ],
   [
    "Sənədlərimiz var. Yenidən başlamalıyıq?",
    "Xeyr. Əvvəlcə onları öyrənir və işləyənləri saxlayırıq."
   ],
   [
    "Azərbaycandan kənarda işləyirsiniz?",
    "Bəli, Türkiyədəki və dünya üzrə şirkətlərlə məsafədən. Səfərlər planlaşdırma zamanı razılaşdırılır."
   ]
  ],
  "rel": [
   [
    "/az/iso-9001-documents/",
    "ISO 9001 sənədləri və şablonları"
   ],
   [
    "/az/iso-45001-documents/",
    "ISO 45001 və ISO 14001 SƏTƏM sənədləri"
   ],
   [
    "/az/services/",
    "Layihələr, tender dəstəyi və bütün xidmətlər"
   ]
  ]
 },
 "tr": {
  "title": "ISO Danışmanlığı: 9001, 14001, 45001 | QHSE Expert",
  "desc": "25+ yıl deneyimli baş tetkikçiden ISO 9001, 14001 ve 45001 danışmanlığı. Türkiye, Azerbaycan ve dünya geneli: boşluk analizinden belgelendirmeye.",
  "home": "Ana sayfa",
  "wa": "Projenizi konuşalım",
  "kick": "Türkiye · Azerbaycan · dünya geneli",
  "h1": "ISO 9001, 14001 ve 45001: tetkikten geçen yönetim sistemi",
  "lead": "Belgelendirmeden geçen ve sonrasında da işleyen sistemler kuruyoruz: gerçek süreçlerinize uygun, çalışanlarınız için anlaşılır ve müşterinizin sorularına hazır. Çalışmayı ISO 9001 ve ISO 45001 baş tetkikçisi yürütür.",
  "content": {
   "stats": [
    [
     "25+",
     "yıl kalite ve İSG deneyimi"
    ],
    [
     "35",
     "müşteri"
    ],
    [
     "11",
     "sıfırdan kurulan yönetim sistemi"
    ],
    [
     "13",
     "tetkik"
    ]
   ],
   "painH": "Belgelendirme neden zorlaşır",
   "painP": "Belge nadiren tek bir form eksik diye kaybedilir. Sorun genellikle sistemin yalnızca kâğıt üzerinde olmasıdır.",
   "pains": [
    [
     "Kopyalanmış dokümanlar",
     "Başka şirketten alınan prosedürler yapmadığınız işi anlatır. Tetkikçi bunu ilk görüşmelerde fark eder."
    ],
    [
     "Kanıt yok",
     "Prosedürde bir şey yazar, ama uygulandığını gösteren kayıt yoktur."
    ],
    [
     "Çalışanlar dahil değil",
     "Sistemi tek kişi bilir. Çalışanlar kendi risklerini ve önlemlerini anlatamaz."
    ],
    [
     "Süre baskısı",
     "İhale veya müşteri belge ister, nereden başlanacağı belli değildir."
    ]
   ],
   "whyH": "Neden QHSE Expert",
   "why": [
    [
     "İlk günden tetkikçi bakışı",
     "Çalışmayı baş tetkikçi yürütür; sistem, inceleneceği şekilde hazırlanır."
    ],
    [
     "İki taraflı deneyim",
     "Petrol ve gaz, EPC, enerji ve inşaat projelerinde hem işveren hem yüklenici tarafında."
    ],
    [
     "Önce teşhis, sonra karar",
     "Mevcut sisteminizi ve kayıtlarınızı inceler, neyin korunacağına, düzeltileceğine veya kurulacağına sonra karar veririz. İşleyen bir şeyi yeniden yazdırmak için ödeme yapmazsınız."
    ],
    [
     "Şirketinize özel",
     "Dokümanlar süreçlerinize, rollerinize ve risklerinize göre hazırlanır; ekibiniz çalışmaya katılır."
    ],
    [
     "İhaleye hazır",
     "İSG planları, risk değerlendirmeleri, iş yöntem beyanları, ITP ve ön yeterlilik dosyaları aynı ekipten."
    ],
    [
     "Çalışma dilleri",
     "İngilizce, Azerbaycan Türkçesi ve Rusça."
    ]
   ],
   "projH": "Seçilmiş deneyim",
   "projP": "Sıfırdan belgelendirdiğimiz şirketlerin çoğunda başlangıçta neredeyse hiç doküman ve yönetim sistemi yoktu.",
   "proj": [
    [
     "Sıfırdan belgelendirme, Azerbaycan",
     "Cross-Caspian Oil and Gas, Edelweiss Logistics, Retems, Voltage Energy, Hazar Deniz Service, Predsol MMC ve diğerleri: tam doküman paketi, tetkik savunuldu, belge alındı."
    ],
    [
     "Worley, Umman",
     "Prosedürleriyle birlikte eksiksiz bir İş İzni (Permit to Work) sistemi kurulup devreye alındı."
    ],
    [
     "SOCAR Petroleum Georgia",
     "Proses Güvenliği ve Varlık Bütünlüğü Yönetimi dahil personel eğitimi."
    ],
    [
     "Eni (Ukrayna) ve Vikoil",
     "Tetkikler."
    ]
   ],
   "procH": "Belgeye giden yol",
   "get": "Çıktı",
   "steps": [
    [
     "Boşluk analizi",
     "Süreçler, dokümanlar ve kayıtlar standardın her maddesine göre incelenir.",
     "nelerin mevcut, nelerin eksik olduğunu gösteren net liste"
    ],
    [
     "Plan",
     "Kapsam, öncelikler, sorumlular ve tarihler yönetimle belirlenir.",
     "gerçekçi kurulum planı"
    ],
    [
     "Sistemin tasarımı",
     "Politika, hedefler, prosedürler, formlar, kayıt listeleri ve KPI'lar.",
     "işleyişinize uygun dokümante sistem"
    ],
    [
     "Eğitim ve devreye alma",
     "Yöneticiler ve çalışanlar rollerini öğrenir ve kayıt tutmaya başlar.",
     "eğitimli personel ve ilk kanıtlar"
    ],
    [
     "İç tetkik ve yönetimin gözden geçirmesi",
     "Sistemi belgelendirme kuruluşundan önce biz sınarız.",
     "tetkik raporu ve düzeltici faaliyet planı"
    ],
    [
     "Belgelendirme tetkiki",
     "Seçtiğiniz akredite kuruluşun tetkikinde yanınızda oluruz.",
     "bulguların yanıtlanması ve kapatılmasında destek"
    ]
   ],
   "stdH": "Standartlar",
   "std": [
    [
     "ISO 9001",
     "Kalite: tutarlı süreçler, memnun müşteriler, daha az yeniden işleme ve şikâyet."
    ],
    [
     "ISO 14001",
     "Çevre: boyutlar ve etkiler, yasal şartlar, atıklar ve acil durumlar."
    ],
    [
     "ISO 45001",
     "İş sağlığı ve güvenliği: tehlikeler, risk kontrolü, olaylar ve yasal uyum."
    ],
    [
     "IMS",
     "Üç standart için entegre sistem: tek doküman seti, tek tetkik programı, daha az evrak."
    ]
   ],
   "fmtH": "Çalışma şeklinizi seçin",
   "fmt": [
    [
     "Anahtar teslim",
     "Boşluk analizinden belgelendirme tetkikine kadar projeyi biz yürütürüz."
    ],
    [
     "Uzman desteği",
     "İşi ekibiniz yapar; biz inceler, eğitir ve iç tetkik yaparız."
    ],
    [
     "Hazır setler",
     "Kendiniz uyarlayacağınız düzenlenebilir ISO şablonları (İngilizce), gerekirse danışmanlıkla."
    ]
   ],
   "startH": "Tek bir e-posta ile başlayın",
   "startP": "Şunları gönderin, sonraki adımı söyleyelim:",
   "start": [
    "faaliyet alanınız ve çalışan sayınız",
    "hangi standart ve neden gerekli (ihale, müşteri, kendi kararınız)",
    "hedef tarihiniz",
    "elinizde hangi dokümanlar var"
   ]
  },
  "faq": [
   [
    "Belgeyi siz mi veriyorsunuz?",
    "Hayır. Belgeleri akredite belgelendirme kuruluşları verir. Böylece hazırlık ve belgelendirme bağımsız kalır: biz sizi hazırlar ve tetkikte destek oluruz."
   ],
   [
    "Kurulum ne kadar sürer?",
    "Şirketin büyüklüğüne, faaliyetlerine ve mevcut duruma bağlıdır. Boşluk analizi gerçekçi bir plan verir."
   ],
   [
    "Dokümanlarımız var. Sıfırdan mı başlayacağız?",
    "Hayır. Önce inceler ve işleyenleri koruruz."
   ],
   [
    "Azerbaycan dışında çalışıyor musunuz?",
    "Evet, Türkiye'deki ve dünya genelindeki şirketlerle uzaktan. Saha ziyaretleri planlama sırasında kararlaştırılır."
   ]
  ],
  "rel": [
   [
    "/iso-9001-documents/",
    "ISO 9001 şablonları (İngilizce)"
   ],
   [
    "/iso-45001-documents/",
    "ISO 45001 ve ISO 14001 şablonları (İngilizce)"
   ],
   [
    "/services/",
    "Projeler ve tüm hizmetler (İngilizce)"
   ]
  ]
 }
};
for (const k in L) { L[k].body = body(L[k].content, k); L[k].secs = []; delete L[k].content; }
module.exports = Object.assign({ slug: "iso-consultant", langs: ["en", "az", "ru", "tr"] }, L);
