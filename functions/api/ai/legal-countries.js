// National law libraries for the legal register, one entry per country. Azerbaijan is in legal.js.
// Row: [activity (null = every employer), requirement, edition, subject, department, activities, check, action, responsible, source]
// Numbers and dates are never guessed: where one is not certain the act is named without it.
const PRAVO = "http://pravo.gov.ru/";
const NOW = "Действующая редакция (проверить на pravo.gov.ru)";
const TERM = "Действующая редакция и срок действия (проверить на pravo.gov.ru)";
const r = (activity, requirement, subject, department, activities, check, action, responsible, edition = NOW) =>
  [activity, requirement, edition, subject, department, activities, check, action, responsible, PRAVO];
const ALL = "Все подразделения", EVERY = "Все виды деятельности", OT = "Служба охраны труда";

export const LIB = {
  ru: {
    name: "Russia", language: "Russian", checked: "24.12.2026",
    title: "Реестр законодательных и иных требований (Legal compliance register)",
    status: "Требуется оценка", open: "Открыто", client: "Требования заказчика, проекта и объекта",
    evidence: "Приказы, инструкции, журналы инструктажей и обучения, акты, удостоверения, чек-листы",
    gap: "Оценить по фактическим документам и результатам проверки объекта",
    missing: "Проверьте каждую строку по официальному тексту: номера и редакции меняются",
    how: [
      "Назначение: определить законодательные и иные требования и оценить соответствие",
      "Важно: при каждом пересмотре проверять действующую редакцию на официальном портале",
      "Статус: пробелы заполнять по фактическим документам и проверкам объекта",
      "Пересмотр: не реже раза в год и при изменении законодательства, работ или оборудования"
    ],
    rows: [
      r(null, "Трудовой кодекс Российской Федерации № 197-ФЗ от 30.12.2001, раздел X «Охрана труда»", "Обязанности работодателя, управление профрисками, обучение, медосмотры, расследование несчастных случаев", ALL, EVERY, "Проверить приказы, СУОТ, карты оценки рисков", "Определить ответственных и оценить выполнение обязанностей", "Руководитель / " + OT),
      r(null, "Федеральный закон № 426-ФЗ от 28.12.2013 «О специальной оценке условий труда»", "Проведение СОУТ и гарантии по её результатам", OT + " / HR", EVERY, "Проверить отчёты о СОУТ и сроки", "Провести СОУТ для новых и изменённых рабочих мест", OT),
      r(null, "Федеральный закон № 125-ФЗ от 24.07.1998 об обязательном социальном страховании от несчастных случаев на производстве и профзаболеваний", "Страхование работников и порядок выплат", "HR / Бухгалтерия", EVERY, "Проверить регистрацию и уплату взносов", "Контролировать уплату взносов", "Главный бухгалтер"),
      r(null, "Постановление Правительства РФ № 2464 от 24.12.2021 о порядке обучения по охране труда (с изменениями, постановление № 805 от 30.06.2026)", "Инструктажи, стажировка, обучение и проверка знаний, первая помощь, СИЗ", OT + " / HR", EVERY, "Проверить программы, протоколы и журналы", "Обновить программы с учётом изменений, действующих с 31.08.2026, и составить матрицу обучения", OT, "Ред. с 31.08.2026; действует до 01.09.2032 (проверить на pravo.gov.ru)"),
      r(null, "Федеральный закон № 69-ФЗ от 21.12.1994 «О пожарной безопасности»", "Обязанности организации по пожарной безопасности", ALL, EVERY, "Проверить приказы и назначенных лиц", "Назначить ответственного за пожарную безопасность", "Руководитель"),
      r(null, "Правила противопожарного режима в РФ, постановление Правительства РФ № 1479 от 16.09.2020", "Эвакуация, огнетушители, инструктажи, огневые работы", ALL, EVERY, "Проверить планы эвакуации, огнетушители и журналы", "Провести проверку объекта и тренировку эвакуации", "Ответственный за пожарную безопасность", TERM),
      r("height", "Правила по охране труда при работе на высоте, приказ Минтруда России № 782н", "Группы по безопасности, наряд-допуск, защита от падения, спасение", "Производство / " + OT, "Работы на высоте", "Проверить наряды-допуски, удостоверения и осмотры СИЗ", "Разработать ППР или технологические карты и план спасения", "Производитель работ", TERM),
      r("construction", "Правила по охране труда при строительстве, реконструкции и ремонте, приказ Минтруда России № 883н", "Организация стройплощадки и производства работ", "Строительство", "Строительные работы", "Проверить ППР и акты-допуски", "Подготовить ППР и акт-допуск", "Руководитель проекта", TERM),
      r("electrical", "Правила по охране труда при эксплуатации электроустановок, приказ Минтруда России № 903н", "Группы по электробезопасности, наряды, отключения и заземление", "Электрослужба", "Электромонтаж, испытания, ремонт", "Проверить группы, наряды и испытания защитных средств", "Назначить ответственного за электрохозяйство", "Главный энергетик", TERM),
      r("confined", "Правила по охране труда при работе в ограниченных и замкнутых пространствах, приказ Минтруда России № 902н", "Наряд-допуск, контроль воздуха, наблюдающий, спасение", "Производство / " + OT, "Работы в замкнутых пространствах", "Проверить перечень ОЗП, наряды и замеры", "Составить перечень ОЗП и план спасения", "Производитель работ", TERM),
      r("manual", "Правила по охране труда при погрузочно-разгрузочных работах и размещении грузов, приказ Минтруда России № 753н", "Нормы и способы перемещения и складирования грузов", "Склад / Производство", "Погрузка и разгрузка", "Проверить инструкции и места складирования", "Механизировать тяжёлые операции и обучить персонал", "Начальник склада", TERM),
      r(null, "Федеральный закон № 116-ФЗ от 21.07.1997 «О промышленной безопасности опасных производственных объектов»", "Регистрация ОПО, экспертиза, производственный контроль (если есть ОПО)", "Техническая служба", "Опасные производственные объекты", "Проверить свидетельство о регистрации ОПО и экспертизы", "Определить, есть ли ОПО", "Главный инженер"),
      r("lifting", "Федеральные нормы и правила по подъёмным сооружениям, приказ Ростехнадзора № 461 от 26.11.2020", "Краны, грузозахватные приспособления, допуск персонала, ППР кранами", "Техническая служба", "Подъёмные работы", "Проверить паспорта, освидетельствования и удостоверения", "Назначить специалистов по надзору и безопасному производству работ", "Главный механик", TERM),
      r("environment", "Федеральный закон № 7-ФЗ от 10.01.2002 «Об охране окружающей среды»", "Нормирование воздействия, учёт объектов, экологический контроль", "Экологическая служба", "Работы с воздействием на среду", "Проверить постановку объекта на учёт и отчётность", "Определить категорию объекта", "Эколог"),
      r("environment", "Федеральный закон № 89-ФЗ от 24.06.1998 «Об отходах производства и потребления»", "Паспортизация, накопление, передача и учёт отходов", "Экологическая служба / Склад", "Работы с образованием отходов", "Проверить паспорта отходов и договоры", "Организовать раздельное накопление и учёт", "Эколог"),
      r("vehicles", "Федеральный закон № 196-ФЗ от 10.12.1995 «О безопасности дорожного движения»", "Допуск водителей, медосмотры, техническое состояние транспорта", "Транспортная служба", "Перевозки и работа техники", "Проверить права, путевые листы и медосмотры", "Назначить ответственного за БДД", "Начальник транспорта"),
      ...[["excavation", "Земляные и траншейные работы"], ["hot", "Огневые и газосварочные работы"], ["chemicals", "Работы с химическими веществами"], ["asbestos", "Работы с асбестом"], ["noise", "Защита от шума"]]
        .map(([k, t]) => r(k, t + ": применимые правила и санитарные нормы", "Управление рисками, обучение и допуски", "Производство / " + OT, t, "Проверить объект и записи", "Определить применимый акт по официальному источнику", OT, "Уточнить применимый акт")),
      r(null, "ISO 45001:2018 (пункты 6.1.3 и 9.1.2) с изменением 1:2024", "Определение требований и оценка соответствия", ALL, EVERY, "Внутренний аудит", "Оценивать соответствие не реже раза в год", OT, "2018; Amd 1:2024"),
      r(null, "Требования заказчика, проекта и объекта", "Правила заказчика, технические условия, объектовые инструкции и договор", "Проект / " + OT, "Проектные работы", "Проверить договор и требования объекта", "Составить перечень требований", "Руководитель проекта", "По каждому проекту")
    ]
  }
};

const AD = "https://adilet.zan.kz/rus/docs/";
const KZNOW = "Действующая редакция (проверить на adilet.zan.kz)";
const k = (activity, requirement, subject, doc, activities = EVERY) =>
  [activity, requirement, KZNOW, subject, "Служба охраны труда", activities, "Проверить документы и объект", "Определить ответственных и оценить выполнение", OT, doc ? AD + doc : AD.replace("docs/", "")];
LIB.kz = {
  ...LIB.ru, name: "Kazakhstan",
  missing: "Проверьте каждую строку по adilet.zan.kz; подзаконные правила по видам работ добавьте отдельно",
  rows: [
    k(null, "Трудовой кодекс Республики Казахстан от 23.11.2015 № 414-V", "Безопасность и охрана труда, обучение, медосмотры, расследование несчастных случаев", "K1500000414"),
    k(null, "Закон РК от 07.02.2005 № 30 об обязательном страховании работника от несчастных случаев", "Страхование работников", "Z050000030_"),
    k(null, "Закон РК от 11.04.2014 № 188-V «О гражданской защите»", "Пожарная и промышленная безопасность, чрезвычайные ситуации", "Z1400000188"),
    k("environment", "Экологический кодекс Республики Казахстан от 02.01.2021 № 400-VI", "Разрешения, отходы, производственный экологический контроль", "K2100000400", "Работы с воздействием на среду"),
    k("vehicles", "Закон РК от 17.04.2014 № 194-V «О дорожном движении»", "Водители, транспорт, безопасность движения", "Z1400000194", "Перевозки и работа техники"),
    ...[["height", "Работы на высоте"], ["construction", "Строительные работы"], ["electrical", "Электроустановки"], ["confined", "Замкнутые пространства"], ["hot", "Огневые работы"], ["lifting", "Грузоподъёмные работы"], ["excavation", "Земляные работы"], ["chemicals", "Химические вещества"], ["asbestos", "Работы с асбестом"], ["noise", "Защита от шума"], ["manual", "Ручное перемещение грузов"]]
      .map(([a, t]) => k(a, t + ": применимые правила и нормы", "Управление рисками, обучение и допуски", "", t)),
    ...LIB.ru.rows.slice(-2).map(x => [...x.slice(0, -1), AD.replace("docs/", "")])
  ]
};

const TOPICS_RU = [["height", "Работы на высоте"], ["construction", "Строительные работы"], ["electrical", "Электроустановки"], ["confined", "Замкнутые пространства"], ["hot", "Огневые работы"], ["lifting", "Грузоподъёмные работы"], ["excavation", "Земляные работы"], ["chemicals", "Химические вещества"], ["asbestos", "Работы с асбестом"], ["noise", "Защита от шума"], ["manual", "Ручное перемещение грузов"], ["environment", "Охрана окружающей среды"], ["vehicles", "Транспорт"]];

// Russian-language registers built from [activity, act, subject]; topics without a named act get a "find the act" row.
function russian(name, portal, site, acts) {
  const make = (activity, requirement, subject) =>
    [activity, requirement, "Действующая редакция (проверить на " + site + ")", subject, "Служба охраны труда", activity ? (TOPICS_RU.find(t => t[0] === activity)?.[1] || EVERY) : EVERY, "Проверить документы и объект", "Определить ответственных и оценить выполнение", OT, portal];
  const covered = new Set(acts.map(a => a[0]));
  return {
    ...LIB.ru, name,
    missing: "Проверьте каждую строку по " + site + "; подзаконные правила по видам работ добавьте отдельно",
    rows: [
      ...acts.map(a => make(...a)),
      ...TOPICS_RU.filter(t => !covered.has(t[0])).map(([a, t]) => make(a, t + ": применимые правила и нормы", "Управление рисками, обучение и допуски")),
      ...LIB.ru.rows.slice(-2).map(x => [...x.slice(0, -1), portal])
    ]
  };
}

LIB.by = russian("Belarus", "https://pravo.by/", "pravo.by", [
  [null, "Трудовой кодекс Республики Беларусь от 26.07.1999 № 296-З", "Трудовые отношения и обязанности по охране труда"],
  [null, "Закон Республики Беларусь от 23.06.2008 № 356-З «Об охране труда»", "Управление охраной труда, обучение, медосмотры, СИЗ"],
  [null, "Закон Республики Беларусь от 15.06.1993 № 2403-XII «О пожарной безопасности»", "Пожарная безопасность"],
  [null, "Закон Республики Беларусь от 05.01.2016 № 354-З «О промышленной безопасности»", "Опасные производственные объекты (если есть)"],
  ["environment", "Закон Республики Беларусь «Об охране окружающей среды»", "Воздействие на окружающую среду и экологический контроль"],
  ["environment", "Закон Республики Беларусь «Об обращении с отходами»", "Учёт, накопление и передача отходов"],
  ["vehicles", "Закон Республики Беларусь «О дорожном движении»", "Водители, транспорт, безопасность движения"]
]);

LIB.uz = russian("Uzbekistan", "https://lex.uz/", "lex.uz", [
  [null, "Трудовой кодекс Республики Узбекистан, Закон № ЗРУ-798 от 28.10.2022 (действует с 30.04.2023)", "Трудовые отношения и обязанности по охране труда"],
  [null, "Закон Республики Узбекистан «Об охране труда» (ЗРУ-410 от 22.09.2016)", "Управление охраной труда, обучение, медосмотры"],
  [null, "Закон Республики Узбекистан «О пожарной безопасности»", "Пожарная безопасность"],
  [null, "Закон Республики Узбекистан «О промышленной безопасности опасных производственных объектов»", "Опасные производственные объекты (если есть)"],
  ["environment", "Закон Республики Узбекистан «Об охране природы» № 754-XII от 09.12.1992", "Воздействие на окружающую среду"],
  ["environment", "Закон Республики Узбекистан «Об отходах» № 362-II от 05.04.2002", "Учёт, накопление и передача отходов"],
  ["vehicles", "Закон Республики Узбекистан «О безопасности дорожного движения»", "Водители, транспорт, безопасность движения"]
]);

const TOPICS_EN = [["height", "Work at height"], ["construction", "Construction work"], ["electrical", "Electrical work"], ["confined", "Confined spaces"], ["hot", "Hot work"], ["lifting", "Lifting operations"], ["excavation", "Excavation"], ["chemicals", "Hazardous substances"], ["asbestos", "Asbestos"], ["noise", "Noise"], ["manual", "Manual handling"], ["environment", "Environmental protection"], ["vehicles", "Vehicles and driving"]];
const CLIENT = "Client and contract requirements";

// English-language registers, same shape as the Russian ones.
function english(name, portal, site, acts) {
  const NOW_EN = "Current consolidated version (verify on " + site + ")";
  const make = (activity, requirement, subject, edition = NOW_EN, source = portal) =>
    [activity, requirement, edition, subject, "HSE", activity ? (TOPICS_EN.find(t => t[0] === activity)?.[1] || "All activities") : "All activities", "Compare documents and site practice with the requirement", "Name the responsible person and evaluate compliance", "HSE Manager", source];
  const covered = new Set(acts.map(a => a[0]));
  return {
    name, language: "English", checked: "24.12.2026",
    title: "Legal Compliance Register - " + name,
    status: "Assessment required", open: "Open", client: CLIENT,
    evidence: "Orders, procedures, training records, inspection reports, certificates, checklists",
    gap: "To be evaluated from documents and site inspections",
    missing: "Confirm every row against the official text (" + site + "); add local and sector rules that apply to the project",
    how: ["Purpose: identify the legal and other requirements and evaluate compliance", "Important: check the current official text at every review", "Status: fill in the gaps from real documents and site inspections", "Review: at least once a year and when the law, activities or equipment change"],
    rows: [
      ...acts.map(a => make(...a)),
      ...TOPICS_EN.filter(t => !covered.has(t[0])).map(([a, t]) => make(a, t + ": applicable regulations and standards", "Risk control, training and authorisation", "To be identified")),
      make(null, "ISO 45001:2018 (clauses 6.1.3 and 9.1.2) with Amendment 1:2024", "Identify requirements and evaluate compliance", "2018; Amd 1:2024"),
      make(null, CLIENT, "Client rules, specifications and site instructions", "Each project", "Contract documents")
    ]
  };
}

LIB.tr = english("Turkey", "https://www.mevzuat.gov.tr/", "mevzuat.gov.tr", [
  [null, "Occupational Health and Safety Law No. 6331 (Official Gazette, 30 June 2012)", "Risk assessment, OHS services, training, accident reporting"],
  [null, "Labour Law No. 4857", "Employment conditions and working time"],
  ["environment", "Environmental Law No. 2872", "Pollution prevention, waste and permits"],
  ["vehicles", "Road Traffic Law No. 2918", "Drivers, vehicles and road safety"],
  ["construction", "Regulation on Occupational Health and Safety in Construction Works", "Site organisation, height, excavation and lifting on construction sites"]
]);

LIB.de = english("Germany", "https://www.gesetze-im-internet.de/", "gesetze-im-internet.de and dguv.de", [
  [null, "Arbeitsschutzgesetz (ArbSchG), Occupational Health and Safety Act", "Risk assessment, instruction, employer duties"],
  [null, "Arbeitssicherheitsgesetz (ASiG)", "Company doctors and safety specialists"],
  [null, "DGUV Vorschrift 1, Principles of prevention", "Accident insurer rules: organisation, instruction, first aid"],
  [null, "Betriebssicherheitsverordnung (BetrSichV)", "Safe use and inspection of work equipment"],
  [null, "Arbeitsstättenverordnung (ArbStättV)", "Workplaces, escape routes and welfare"],
  ["chemicals", "Gefahrstoffverordnung (GefStoffV)", "Hazardous substances, including asbestos"],
  ["construction", "Baustellenverordnung (BaustellV)", "Construction site coordination and safety plan"],
  ["noise", "Lärm- und Vibrations-Arbeitsschutzverordnung", "Noise and vibration exposure"],
  ["environment", "Kreislaufwirtschaftsgesetz (KrWG)", "Waste management"]
]);

LIB.sa = english("Saudi Arabia", "https://laws.boe.gov.sa/", "laws.boe.gov.sa and hrsd.gov.sa", [
  [null, "Labor Law, Royal Decree No. M/51 (1426H, 2005), as amended", "Employer duties, protection against occupational hazards, work injuries"],
  [null, "Ministry of Human Resources and Social Development occupational safety and health regulations", "Workplace precautions, training and first aid"],
  [null, "Saudi Building Code and Civil Defense fire protection requirements", "Fire and building safety"],
  ["environment", "Environmental Law and its implementing regulations", "Permits, pollution and waste"],
  ["vehicles", "Traffic Law", "Drivers, vehicles and road safety"]
]);

LIB.ae = english("United Arab Emirates", "https://uaelegislation.gov.ae/", "uaelegislation.gov.ae and mohre.gov.ae", [
  [null, "Federal Decree-Law No. 33 of 2021 on the Regulation of Employment Relationships, as amended", "Safe working environment and employer duties"],
  [null, "Cabinet Resolution No. 1 of 2022 implementing Federal Decree-Law No. 33 of 2021", "Implementing rules, including occupational safety"],
  [null, "Ministerial Resolution No. 44 of 2022 on occupational health and safety and labour accommodation (check later decisions)", "Occupational health and safety, accommodation, incident reporting"],
  [null, "Emirate requirements where the work is (for example the Abu Dhabi OSH framework, Dubai construction safety code)", "Local permits, management system and reporting"],
  ["environment", "Federal environmental protection law and emirate environmental rules", "Permits, pollution and waste"],
  ["vehicles", "Federal traffic law", "Drivers, vehicles and road safety"]
]);
