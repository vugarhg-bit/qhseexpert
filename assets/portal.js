/* QHSE Expert — on-site inspection page and client portal (EN / AZ / RU). Backend: owner's Google Apps Script web app. */
(function () {
  var API = "https://script.google.com/macros/s/AKfycbz9fZAyfLdWN4Qxg_8VgqiZadAGl-Q10RMAGdp6qNsrga6I82R3HIhRmXYuMo0bj1U/exec";
  var STATUS = ["Received", "Under review", "Quote sent", "Inspector assigned", "Scheduled", "Inspection done", "Report ready", "Closed"];
  var T = {
    en: {
      fContact: "Site contact person and phone", fContactH: "The person who will meet the inspector and arrange the pass on the day of the visit.", fAccessB: "Site access is the client's responsibility.", fAccess: "I confirm that we will arrange unhindered access for the inspector: gate pass, site induction, any permits and escort required by the site, and a site representative during the visit. If the inspector cannot enter or work on site for reasons on our side, the visit is charged as carried out.", fHasKey: "I already have an access key from an earlier request", accH: "Site access is arranged by the client", acc: "A mandatory condition: the client arranges unhindered access for our inspector — gate pass, site induction, permits and escort required by the site, and a site representative during the visit. If the inspector cannot enter or work on site for reasons on the client's side, the visit is charged as carried out.", e_access: "Please confirm that you will arrange site access.",
      navHome: "Home", navInsp: "On-site inspection", navPortal: "Client portal", navContact: "Contact",
      // inspection page
      kick: "New service", h1: "On-site HSE and QA/QC inspections, ordered online",
      lead: "You are far from the site, but you need a professional's eyes on it. Order an inspection online: a vetted HSE or QA/QC specialist visits the site, checks it against an agreed checklist, collects time-stamped photo evidence, and you receive a signed report in your client portal.",
      ctaOrder: "Order an inspection", ctaPortal: "Open the client portal",
      p1: "Agreed checklist before the visit", p1s: "Built for your request: ISO 45001, ISO 9001, ISO 14001, local law or your own requirements",
      p2: "Vetted specialists", p2s: "From our network of 50+ HSE managers, QA/QC inspectors and auditors",
      p3: "Photo and video evidence", p3s: "Time-stamped and location-tagged, attached to every finding",
      p4: "Everything online", p4s: "Request, quote, status, messages and report in one client portal",
      whatH: "What we inspect",
      w1: "HSE compliance inspection", w1d: "Site safety walk against ISO 45001, the client's HSE plan and local legal requirements: permits to work, work at height, lifting, electrical, housekeeping, PPE, emergency arrangements.",
      w2: "Construction progress verification", w2d: "Independent confirmation of progress and quality for owners, investors and banks before a payment or a milestone.",
      w3: "Pre-insurance risk survey", w3d: "Fire, process and occupational risk survey of a facility with a risk rating and recommendations for the insurer.",
      w4: "Contractor and subcontractor HSE audit", w4d: "Check that a contractor actually works to its HSE plan and the client's requirements, with objective evidence.",
      w5: "QA/QC inspection and witness", w5d: "ITP hold and witness points, incoming material, welding and coating, electrical panels, final inspection and site acceptance.",
      w6: "Lifting equipment and certificates", w6d: "Visual check of cranes and lifting accessories, inspection certificates, operator competence records and lift plans.",
      w7: "Environmental and waste check", w7d: "Waste segregation and storage, spill control, chemical storage and environmental permits on site.",
      w8: "Something else", w8d: "Describe what you need checked. If it is within HSE, quality or compliance, we will tell you how we can do it.",
      howH: "How it works",
      s1: "Request", s1d: "Fill in the online form: site, type of inspection, requirements, preferred date. Attach drawings or photos if you have them.",
      s2: "Quote", s2d: "Within 2 working days you get a scope, a price and a date in your client portal.",
      s3: "Checklist and inspector", s3d: "After you accept, we agree the checklist with you and assign a named specialist.",
      s4: "Site visit", s4d: "The inspector checks the site, records findings with photo and video evidence and talks to the site team.",
      s5: "Report", s5d: "You receive a signed report with findings, risk ratings and recommendations, in English, Azerbaijani or Russian.",
      whoH: "Who it is for",
      who1: "Foreign owners and investors", who1d: "who need an independent view of a project in the region.",
      who2: "Banks and leasing companies", who2d: "checking collateral and construction progress.",
      who3: "Insurers and brokers", who3d: "who need a risk survey before cover.",
      who4: "Main contractors and EPCs", who4d: "verifying subcontractors and suppliers.",
      geoH: "Where", geo: "Azerbaijan first. Georgia, Türkiye, Central Asia and the Gulf on request: we confirm inspector availability in the quote.",
      aiH: "Ready for AI agents", ai: "We are building an API and an MCP connector so that your AI assistant or procurement system can order inspections and receive reports automatically. Until then every request goes through the client portal.",
      ctaFoot: "Tell us about your site. The request is free and you will receive a quote in your client portal.",
      // portal
      pH1: "Client portal", pLead: "Order an on-site inspection, follow its status, talk to us and download the report — all in one place.",
      tabNew: "New request", tabMine: "My requests",
      fName: "Your name", fCompany: "Company", fEmail: "E-mail", fPhone: "Phone / WhatsApp", fCountry: "Country", fCity: "City and site address",
      fSite: "Type of site", fType: "Type of inspection", fStd: "Standards or requirements", fStdH: "For example ISO 45001, client HSE plan, Azerbaijan Labour Code, your ITP",
      fDate: "Preferred date", fUrg: "Urgency", urgStd: "Standard", urgFast: "Urgent (within 5 working days)", fLang: "Report language",
      fDesc: "What should be checked?", fDescH: "Describe the site, the works, what worries you and what decision the report should support.",
      fFiles: "Files (optional)", fFilesH: "Up to 3 files, 5 MB each: photos, drawings or PDF.",
      fKey: "Access key", fKeyH: "Only if you already have one from an earlier request.",
      fConsent: "I agree that QHSE Expert stores the data and files in this request to prepare a quote and do the inspection. I can ask for deletion at info@qhseexpert.com.",
      send: "Send request", sending: "Sending…",
      okNew: "Request received.", yourId: "Request number", yourKey: "Your access key", keyNote: "Save this key. Together with your e-mail it opens your requests in the portal. We cannot show it again.",
      copy: "Copy", copied: "Copied", toMine: "Go to my requests",
      loginH: "Sign in to see your requests", login: "Sign in", logout: "Sign out", noReq: "No requests yet.",
      created: "Created", place: "Site", prefDate: "Preferred date", inspector: "Inspector", quote: "Quote", updated: "Updated",
      fromUs: "Message from QHSE Expert", yourMsgs: "Your messages", checklist: "Open checklist", report: "Download report",
      msgPh: "Write a message about this request", msgSend: "Send", msgOk: "Message sent.",
      st: { "Received": "Received", "Under review": "Under review", "Quote sent": "Quote sent", "Inspector assigned": "Inspector assigned", "Scheduled": "Scheduled", "Inspection done": "Inspection done", "Report ready": "Report ready", "Closed": "Closed", "Cancelled": "Cancelled" },
      sites: ["Construction site", "Oil and gas facility", "Factory or workshop", "Warehouse or logistics", "Power or renewable energy", "Office or public building", "Other"],
      types: ["HSE compliance inspection", "Construction progress verification", "Pre-insurance risk survey", "Contractor HSE audit", "QA/QC inspection or witness", "Lifting equipment and certificates", "Environmental and waste check", "Other"],
      langs: ["English", "Azerbaijani", "Russian"],
      e: { email: "Please enter a valid e-mail.", missing: "Please fill in all required fields.", consent: "Please confirm the data consent.", key_needed: "This e-mail already has requests. Enter your access key (field below) to add a new one.", login: "E-mail or access key is not correct.", rate: "Too many attempts. Please try again in an hour.", big: "A file is larger than 5 MB.", net: "Connection problem. Please try again or write to info@qhseexpert.com.", other: "Something went wrong. Please write to info@qhseexpert.com." }
    },
    az: {
      fContact: "Obyektdə əlaqə şəxsi və telefonu", fContactH: "Səfər günü inspektoru qarşılayacaq və buraxılışı təşkil edəcək şəxs.", fAccessB: "Obyektə giriş sifarişçinin məsuliyyətidir.", fAccess: "Təsdiq edirəm ki, inspektor üçün maneəsiz girişi təşkil edəcəyik: buraxılış, obyekt üzrə giriş təlimatı, obyektin tələb etdiyi icazələr və müşayiət, səfər zamanı obyekt nümayəndəsi. İnspektor bizdən asılı səbəblərə görə obyektə daxil ola və ya işləyə bilməsə, səfər icra olunmuş kimi ödənilir.", fHasKey: "Əvvəlki sorğudan giriş açarım artıq var", accH: "Obyektə girişi sifarişçi təşkil edir", acc: "Məcburi şərt: sifarişçi inspektorumuz üçün maneəsiz girişi təşkil edir — buraxılış, obyekt üzrə giriş təlimatı, obyektin tələb etdiyi icazələr və müşayiət, səfər zamanı obyekt nümayəndəsi. İnspektor sifarişçidən asılı səbəblərə görə obyektə daxil ola və ya işləyə bilməsə, səfər icra olunmuş kimi ödənilir.", e_access: "Obyektə girişi təşkil edəcəyinizi təsdiqləyin.",
      navHome: "Ana səhifə", navInsp: "Obyektdə yoxlama", navPortal: "Müştəri kabineti", navContact: "Əlaqə",
      kick: "Yeni xidmət", h1: "Obyektdə SƏTƏM və QA/QC yoxlamaları — onlayn sifariş",
      lead: "Obyektdən uzaqsınız, amma orada peşəkar gözə ehtiyacınız var. Yoxlamanı onlayn sifariş edin: yoxlanılmış SƏTƏM və ya QA/QC mütəxəssisi obyektə gəlir, razılaşdırılmış yoxlama siyahısı üzrə yoxlayır, vaxt qeydli foto sübutlar toplayır, siz isə imzalı hesabatı müştəri kabinetində alırsınız.",
      ctaOrder: "Yoxlama sifariş edin", ctaPortal: "Müştəri kabinetini açın",
      p1: "Səfərdən əvvəl razılaşdırılmış yoxlama siyahısı", p1s: "Sorğunuz üçün hazırlanır: ISO 45001, ISO 9001, ISO 14001, yerli qanunvericilik və ya öz tələbləriniz",
      p2: "Yoxlanılmış mütəxəssislər", p2s: "50-dən çox SƏTƏM meneceri, QA/QC inspektoru və auditordan ibarət şəbəkəmizdən",
      p3: "Foto və video sübutlar", p3s: "Vaxt və yer qeydi ilə, hər nəticəyə əlavə olunur",
      p4: "Hər şey onlayn", p4s: "Sorğu, qiymət təklifi, status, mesajlar və hesabat bir müştəri kabinetində",
      whatH: "Nəyi yoxlayırıq",
      w1: "SƏTƏM uyğunluq yoxlaması", w1d: "ISO 45001, sifarişçinin SƏTƏM planı və yerli qanunvericilik üzrə obyekt yoxlaması: iş icazələri, hündürlükdə iş, yükqaldırma, elektrik, səliqə-sahman, FQV, fövqəladə hallara hazırlıq.",
      w2: "Tikinti gedişatının təsdiqi", w2d: "Ödəniş və ya mərhələ öncəsi sahiblər, investorlar və banklar üçün işlərin gedişatı və keyfiyyətinin müstəqil təsdiqi.",
      w3: "Sığortaqabağı risk araşdırması", w3d: "Obyektin yanğın, texnoloji və peşə risklərinin araşdırılması, risk dərəcəsi və sığortaçı üçün tövsiyələr.",
      w4: "Podratçı və subpodratçı SƏTƏM auditi", w4d: "Podratçının həqiqətən öz SƏTƏM planı və sifarişçinin tələbləri ilə işlədiyinin obyektiv sübutlarla yoxlanılması.",
      w5: "QA/QC yoxlaması və iştirak", w5d: "ITP-də dayanma və iştirak nöqtələri, giriş materialları, qaynaq və örtük, elektrik panelləri, son yoxlama və sahədə qəbul.",
      w6: "Yükqaldırma avadanlığı və sertifikatlar", w6d: "Kranların və yükqaldırma aksesuarlarının vizual yoxlaması, yoxlama sertifikatları, operator səriştəsi qeydləri və qaldırma planları.",
      w7: "Ekoloji və tullantı yoxlaması", w7d: "Obyektdə tullantıların ayrılması və saxlanması, dağılmalara nəzarət, kimyəvi maddələrin saxlanması və ekoloji icazələr.",
      w8: "Başqa bir şey", w8d: "Nəyin yoxlanmalı olduğunu yazın. SƏTƏM, keyfiyyət və ya uyğunluq sahəsindədirsə, necə edə biləcəyimizi bildirəcəyik.",
      howH: "Necə işləyir",
      s1: "Sorğu", s1d: "Onlayn formanı doldurun: obyekt, yoxlama növü, tələblər, istədiyiniz tarix. Varsa çertyoj və ya foto əlavə edin.",
      s2: "Qiymət təklifi", s2d: "2 iş günü ərzində müştəri kabinetində iş həcmi, qiymət və tarix alırsınız.",
      s3: "Yoxlama siyahısı və inspektor", s3d: "Razılaşdıqdan sonra yoxlama siyahısını sizinlə razılaşdırır və adı bəlli mütəxəssis təyin edirik.",
      s4: "Obyektə səfər", s4d: "İnspektor obyekti yoxlayır, nəticələri foto və video sübutlarla qeyd edir və obyekt komandası ilə danışır.",
      s5: "Hesabat", s5d: "Nəticələr, risk dərəcələri və tövsiyələrlə imzalı hesabat alırsınız — ingilis, azərbaycan və ya rus dilində.",
      whoH: "Kimlər üçün",
      who1: "Xarici sahiblər və investorlar", who1d: "regionda layihəyə müstəqil baxış istəyənlər üçün.",
      who2: "Banklar və lizinq şirkətləri", who2d: "girovu və tikinti gedişatını yoxlayanlar üçün.",
      who3: "Sığortaçılar və brokerlər", who3d: "sığortadan əvvəl risk araşdırması lazım olanlar üçün.",
      who4: "Baş podratçılar və EPC şirkətləri", who4d: "subpodratçıları və təchizatçıları yoxlayanlar üçün.",
      geoH: "Harada", geo: "İlk növbədə Azərbaycan. Gürcüstan, Türkiyə, Mərkəzi Asiya və Körfəz ölkələri sorğu ilə: inspektorun mövcudluğunu qiymət təklifində təsdiqləyirik.",
      aiH: "Süni intellekt agentlərinə hazır", ai: "Sizin süni intellekt köməkçiniz və ya satınalma sisteminiz yoxlamaları avtomatik sifariş edib hesabatları ala bilsin deyə API və MCP konnektoru hazırlayırıq. O vaxta qədər hər sorğu müştəri kabineti vasitəsilə gedir.",
      ctaFoot: "Obyektiniz haqqında yazın. Sorğu pulsuzdur, qiymət təklifini müştəri kabinetində alacaqsınız.",
      pH1: "Müştəri kabineti", pLead: "Obyektdə yoxlama sifariş edin, statusu izləyin, bizimlə yazışın və hesabatı yükləyin — hamısı bir yerdə.",
      tabNew: "Yeni sorğu", tabMine: "Sorğularım",
      fName: "Adınız", fCompany: "Şirkət", fEmail: "E-poçt", fPhone: "Telefon / WhatsApp", fCountry: "Ölkə", fCity: "Şəhər və obyektin ünvanı",
      fSite: "Obyektin növü", fType: "Yoxlamanın növü", fStd: "Standartlar və ya tələblər", fStdH: "Məsələn ISO 45001, sifarişçinin SƏTƏM planı, Azərbaycan Əmək Məcəlləsi, ITP-niz",
      fDate: "İstədiyiniz tarix", fUrg: "Təcililik", urgStd: "Standart", urgFast: "Təcili (5 iş günü ərzində)", fLang: "Hesabatın dili",
      fDesc: "Nə yoxlanmalıdır?", fDescH: "Obyekti, işləri, sizi narahat edən məsələləri və hesabatın hansı qərara xidmət etməli olduğunu yazın.",
      fFiles: "Fayllar (istəyə görə)", fFilesH: "3 fayladək, hər biri 5 MB: foto, çertyoj və ya PDF.",
      fKey: "Giriş açarı", fKeyH: "Yalnız əvvəlki sorğudan açarınız varsa.",
      fConsent: "QHSE Expert-in bu sorğudakı məlumat və faylları qiymət təklifi hazırlamaq və yoxlamanı aparmaq üçün saxlamasına razıyam. Silinməsini info@qhseexpert.com ünvanından istəyə bilərəm.",
      send: "Sorğunu göndərin", sending: "Göndərilir…",
      okNew: "Sorğu qəbul edildi.", yourId: "Sorğu nömrəsi", yourKey: "Giriş açarınız", keyNote: "Bu açarı saxlayın. E-poçtunuzla birlikdə kabinetdə sorğularınızı açır. Onu bir daha göstərə bilmərik.",
      copy: "Kopyala", copied: "Kopyalandı", toMine: "Sorğularıma keçin",
      loginH: "Sorğularınızı görmək üçün daxil olun", login: "Daxil ol", logout: "Çıxış", noReq: "Hələ sorğu yoxdur.",
      created: "Yaradılıb", place: "Obyekt", prefDate: "İstənilən tarix", inspector: "İnspektor", quote: "Qiymət təklifi", updated: "Yenilənib",
      fromUs: "QHSE Expert-in mesajı", yourMsgs: "Sizin mesajlarınız", checklist: "Yoxlama siyahısını açın", report: "Hesabatı yükləyin",
      msgPh: "Bu sorğu ilə bağlı mesaj yazın", msgSend: "Göndər", msgOk: "Mesaj göndərildi.",
      st: { "Received": "Qəbul edildi", "Under review": "Nəzərdən keçirilir", "Quote sent": "Qiymət göndərildi", "Inspector assigned": "İnspektor təyin edildi", "Scheduled": "Planlaşdırıldı", "Inspection done": "Yoxlama aparıldı", "Report ready": "Hesabat hazırdır", "Closed": "Bağlandı", "Cancelled": "Ləğv edildi" },
      sites: ["Tikinti sahəsi", "Neft-qaz obyekti", "Zavod və ya sex", "Anbar və ya logistika", "Enerji və ya bərpa olunan enerji", "Ofis və ya ictimai bina", "Digər"],
      types: ["SƏTƏM uyğunluq yoxlaması", "Tikinti gedişatının təsdiqi", "Sığortaqabağı risk araşdırması", "Podratçı SƏTƏM auditi", "QA/QC yoxlaması və ya iştirak", "Yükqaldırma avadanlığı və sertifikatlar", "Ekoloji və tullantı yoxlaması", "Digər"],
      langs: ["İngilis", "Azərbaycan", "Rus"],
      e: { email: "Düzgün e-poçt daxil edin.", missing: "Bütün məcburi xanaları doldurun.", consent: "Məlumatların istifadəsinə razılığı təsdiqləyin.", key_needed: "Bu e-poçtla artıq sorğular var. Yeni sorğu üçün giriş açarınızı aşağıdakı xanaya daxil edin.", login: "E-poçt və ya giriş açarı yanlışdır.", rate: "Çox cəhd edildi. Bir saatdan sonra yenidən yoxlayın.", big: "Fayllardan biri 5 MB-dan böyükdür.", net: "Bağlantı problemi. Yenidən cəhd edin və ya info@qhseexpert.com ünvanına yazın.", other: "Xəta baş verdi. info@qhseexpert.com ünvanına yazın." }
    },
    ru: {
      fContact: "Контактное лицо на объекте и телефон", fContactH: "Человек, который встретит инспектора и оформит пропуск в день выезда.", fAccessB: "Доступ на объект обеспечивает заказчик.", fAccess: "Подтверждаю, что мы обеспечим инспектору беспрепятственный доступ: пропуск, вводный инструктаж на объекте, необходимые наряды-допуски и сопровождение по правилам объекта, а также представителя объекта во время визита. Если инспектор не сможет попасть на объект или работать там по причинам на нашей стороне, выезд оплачивается как выполненный.", fHasKey: "У меня уже есть ключ доступа после прошлой заявки", accH: "Доступ на объект обеспечивает заказчик", acc: "Обязательное условие: заказчик обеспечивает нашему инспектору беспрепятственный доступ — пропуск, вводный инструктаж на объекте, наряды-допуски и сопровождение по правилам объекта, представителя объекта во время визита. Если инспектор не сможет попасть на объект или работать там по причинам на стороне заказчика, выезд оплачивается как выполненный.", e_access: "Подтвердите, что вы обеспечите доступ на объект.",
      navHome: "Главная", navInsp: "Инспекция объекта", navPortal: "Кабинет клиента", navContact: "Контакты",
      kick: "Новая услуга", h1: "Инспекции HSE и QA/QC на объекте — заказ онлайн",
      lead: "Вы далеко от объекта, но вам нужен там взгляд профессионала. Закажите инспекцию онлайн: проверенный специалист HSE или QA/QC приезжает на объект, проверяет его по согласованному чек-листу, собирает фотодоказательства с отметкой времени, а вы получаете подписанный отчёт в кабинете клиента.",
      ctaOrder: "Заказать инспекцию", ctaPortal: "Открыть кабинет клиента",
      p1: "Чек-лист согласуется до выезда", p1s: "Под ваш запрос: ISO 45001, ISO 9001, ISO 14001, местное законодательство или ваши требования",
      p2: "Проверенные специалисты", p2s: "Из нашей сети: более 50 HSE-менеджеров, инспекторов QA/QC и аудиторов",
      p3: "Фото- и видеодоказательства", p3s: "С отметкой времени и места, прикреплены к каждому замечанию",
      p4: "Всё онлайн", p4s: "Заявка, коммерческое предложение, статус, сообщения и отчёт — в одном кабинете",
      whatH: "Что мы проверяем",
      w1: "Инспекция соответствия HSE", w1d: "Обход объекта по ISO 45001, плану HSE заказчика и местным требованиям: наряды-допуски, работы на высоте, подъёмы, электробезопасность, порядок, СИЗ, готовность к ЧС.",
      w2: "Подтверждение хода строительства", w2d: "Независимое подтверждение объёма и качества работ для владельцев, инвесторов и банков перед платежом или этапом.",
      w3: "Обследование рисков перед страхованием", w3d: "Оценка пожарных, технологических и профессиональных рисков объекта с рейтингом и рекомендациями для страховщика.",
      w4: "HSE-аудит подрядчиков и субподрядчиков", w4d: "Проверка с объективными доказательствами, что подрядчик действительно работает по своему плану HSE и требованиям заказчика.",
      w5: "Инспекции и приёмка QA/QC", w5d: "Точки остановки и присутствия по ITP, входной контроль, сварка и покрытия, электрощиты, финальный контроль и приёмка на объекте.",
      w6: "Грузоподъёмное оборудование и сертификаты", w6d: "Визуальный осмотр кранов и грузозахватных приспособлений, свидетельства освидетельствования, допуски операторов и планы подъёма.",
      w7: "Экология и отходы", w7d: "Раздельный сбор и хранение отходов, контроль разливов, хранение химикатов и экологические разрешения на объекте.",
      w8: "Другое", w8d: "Опишите, что нужно проверить. Если это в области HSE, качества или соответствия, мы скажем, как можем это сделать.",
      howH: "Как это работает",
      s1: "Заявка", s1d: "Заполните онлайн-форму: объект, вид инспекции, требования, желаемая дата. Приложите чертежи или фото, если есть.",
      s2: "Предложение", s2d: "В течение 2 рабочих дней в кабинете появятся объём работ, цена и дата.",
      s3: "Чек-лист и инспектор", s3d: "После вашего согласия мы согласуем с вами чек-лист и назначим конкретного специалиста.",
      s4: "Выезд на объект", s4d: "Инспектор проверяет объект, фиксирует замечания с фото и видео и общается с командой объекта.",
      s5: "Отчёт", s5d: "Вы получаете подписанный отчёт с замечаниями, оценкой рисков и рекомендациями — на английском, азербайджанском или русском.",
      whoH: "Для кого",
      who1: "Иностранные владельцы и инвесторы", who1d: "которым нужен независимый взгляд на проект в регионе.",
      who2: "Банки и лизинговые компании", who2d: "проверяющие залог и ход строительства.",
      who3: "Страховщики и брокеры", who3d: "которым нужна оценка рисков перед страхованием.",
      who4: "Генподрядчики и EPC", who4d: "проверяющие субподрядчиков и поставщиков.",
      geoH: "Где", geo: "В первую очередь Азербайджан. Грузия, Турция, Центральная Азия и страны Залива — по запросу: наличие инспектора подтверждаем в предложении.",
      aiH: "Готово для ИИ-агентов", ai: "Мы делаем API и MCP-коннектор, чтобы ваш ИИ-ассистент или система закупок могли заказывать инспекции и получать отчёты автоматически. А пока все заявки идут через кабинет клиента.",
      ctaFoot: "Расскажите о вашем объекте. Заявка бесплатна, предложение вы получите в кабинете клиента.",
      pH1: "Кабинет клиента", pLead: "Закажите инспекцию объекта, следите за статусом, переписывайтесь с нами и скачайте отчёт — всё в одном месте.",
      tabNew: "Новая заявка", tabMine: "Мои заявки",
      fName: "Ваше имя", fCompany: "Компания", fEmail: "E-mail", fPhone: "Телефон / WhatsApp", fCountry: "Страна", fCity: "Город и адрес объекта",
      fSite: "Тип объекта", fType: "Вид инспекции", fStd: "Стандарты или требования", fStdH: "Например ISO 45001, план HSE заказчика, Трудовой кодекс Азербайджана, ваш ITP",
      fDate: "Желаемая дата", fUrg: "Срочность", urgStd: "Обычная", urgFast: "Срочно (в течение 5 рабочих дней)", fLang: "Язык отчёта",
      fDesc: "Что нужно проверить?", fDescH: "Опишите объект, работы, что вас беспокоит и для какого решения нужен отчёт.",
      fFiles: "Файлы (по желанию)", fFilesH: "До 3 файлов по 5 МБ: фото, чертежи или PDF.",
      fKey: "Ключ доступа", fKeyH: "Только если он у вас уже есть после прошлой заявки.",
      fConsent: "Я согласен(на), что QHSE Expert хранит данные и файлы этой заявки, чтобы подготовить предложение и провести инспекцию. Я могу попросить их удалить по адресу info@qhseexpert.com.",
      send: "Отправить заявку", sending: "Отправка…",
      okNew: "Заявка принята.", yourId: "Номер заявки", yourKey: "Ваш ключ доступа", keyNote: "Сохраните этот ключ. Вместе с e-mail он открывает ваши заявки в кабинете. Показать его ещё раз мы не сможем.",
      copy: "Копировать", copied: "Скопировано", toMine: "Перейти к моим заявкам",
      loginH: "Войдите, чтобы увидеть ваши заявки", login: "Войти", logout: "Выйти", noReq: "Заявок пока нет.",
      created: "Создана", place: "Объект", prefDate: "Желаемая дата", inspector: "Инспектор", quote: "Предложение", updated: "Обновлено",
      fromUs: "Сообщение от QHSE Expert", yourMsgs: "Ваши сообщения", checklist: "Открыть чек-лист", report: "Скачать отчёт",
      msgPh: "Напишите сообщение по этой заявке", msgSend: "Отправить", msgOk: "Сообщение отправлено.",
      st: { "Received": "Получена", "Under review": "На рассмотрении", "Quote sent": "Предложение отправлено", "Inspector assigned": "Инспектор назначен", "Scheduled": "Выезд запланирован", "Inspection done": "Инспекция проведена", "Report ready": "Отчёт готов", "Closed": "Закрыта", "Cancelled": "Отменена" },
      sites: ["Строительная площадка", "Нефтегазовый объект", "Завод или цех", "Склад или логистика", "Энергетика или ВИЭ", "Офис или общественное здание", "Другое"],
      types: ["Инспекция соответствия HSE", "Подтверждение хода строительства", "Обследование рисков перед страхованием", "HSE-аудит подрядчика", "Инспекция или приёмка QA/QC", "Грузоподъёмное оборудование и сертификаты", "Экология и отходы", "Другое"],
      langs: ["Английский", "Азербайджанский", "Русский"],
      e: { email: "Введите правильный e-mail.", missing: "Заполните все обязательные поля.", consent: "Подтвердите согласие на обработку данных.", key_needed: "На этот e-mail уже есть заявки. Введите ваш ключ доступа (поле ниже), чтобы добавить новую.", login: "Неверный e-mail или ключ доступа.", rate: "Слишком много попыток. Попробуйте через час.", big: "Один из файлов больше 5 МБ.", net: "Проблема со связью. Попробуйте ещё раз или напишите на info@qhseexpert.com.", other: "Что-то пошло не так. Напишите на info@qhseexpert.com." }
    }
  };
  var EN = T.en;
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
  var lang = (function () { var q = (location.search.match(/[?&]lang=(en|az|ru)/) || [])[1]; var s = q || store("vh-lang") || (navigator.language || "en").slice(0, 2); return T[s] ? s : "en"; })();
  function t(k) { return (T[lang][k] !== undefined ? T[lang][k] : EN[k]); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function $(s, r) { return (r || document).querySelector(s); }

  function apply() {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-t]").forEach(function (el) { el.textContent = t(el.dataset.t); });
    document.querySelectorAll("[data-tp]").forEach(function (el) { el.placeholder = t(el.dataset.tp); });
    document.querySelectorAll(".lang button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.l === lang ? "true" : "false"); });
    fillSelects();
    if (window.QE_RENDER_MINE) window.QE_RENDER_MINE();
  }
  function fillSelects() {
    [["#f-site", "sites"], ["#f-type", "types"], ["#f-lang", "langs"]].forEach(function (p) {
      var sel = $(p[0]); if (!sel) return; var cur = sel.selectedIndex;
      sel.innerHTML = t(p[1]).map(function (x, i) { return '<option value="' + esc(EN[p[1]][i]) + '">' + esc(x) + "</option>"; }).join("");
      if (cur >= 0) sel.selectedIndex = cur;
      else if (p[0] === "#f-lang") sel.selectedIndex = { en: 0, az: 1, ru: 2 }[lang];
    });
    var u = $("#f-urg"); if (u) { var ci = u.selectedIndex; u.innerHTML = '<option value="Standard">' + esc(t("urgStd")) + '</option><option value="Urgent">' + esc(t("urgFast")) + "</option>"; if (ci >= 0) u.selectedIndex = ci; }
  }
  document.querySelectorAll(".lang button").forEach(function (b) { b.addEventListener("click", function () { lang = b.dataset.l; store("vh-lang", lang); apply(); }); });

  function call(body) {
    return fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(body) })
      .then(function (r) { return r.json(); });
  }
  function errText(code) { var e = t("e"); return e[code] || e.other; }
  function count(path) { try { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: path, event: true }); } catch (e) {} }

  // ---------- portal ----------
  var portal = $("#portal");
  if (portal) {
    var tabs = document.querySelectorAll(".tabs button");
    function show(which) {
      tabs.forEach(function (b) { b.setAttribute("aria-selected", b.dataset.tab === which ? "true" : "false"); });
      $("#pane-new").hidden = which !== "new"; $("#pane-mine").hidden = which !== "mine";
      if (location.hash !== "#" + which) history.replaceState(null, "", "#" + which);
      if (which === "mine") loadMine();
    }
    tabs.forEach(function (b) { b.addEventListener("click", function () { show(b.dataset.tab); }); });

    var saved = { email: store("qe-portal-email") || "", key: store("qe-portal-key") || "" };
    if (saved.email) { $("#f-email").value = saved.email; $("#l-email").value = saved.email; }
    if (saved.key) { $("#f-key").value = saved.key; $("#l-key").value = saved.key; }

    var hk = $("#f-haskey"), kw = $("#keywrap");
    function syncKey() { kw.hidden = !hk.checked; }
    if (saved.key) hk.checked = true; syncKey(); hk.addEventListener("change", syncKey);
    function readFiles(list) {
      var files = Array.prototype.slice.call(list || [], 0, 3);
      return Promise.all(files.map(function (f) {
        return new Promise(function (ok, bad) {
          if (f.size > 5 * 1024 * 1024) return bad("big");
          var r = new FileReader(); r.onload = function () { ok({ name: f.name, type: f.type, data: String(r.result).split(",")[1] || "" }); }; r.onerror = function () { bad("other"); }; r.readAsDataURL(f);
        });
      }));
    }
    $("#newform").addEventListener("submit", function (ev) {
      ev.preventDefault();
      var f = ev.target, out = $("#new-out"), btn = $("#send");
      out.innerHTML = "";
      var d = {
        action: "insp_new", hp: f.elements.website.value, name: f.elements.name.value, company: f.elements.company.value, email: f.elements.email.value.trim(), phone: f.elements.phone.value,
        country: f.elements.country.value, city: f.elements.city.value, site: f.elements.site.value, type: f.elements.type.value, std: f.elements.std.value, date: f.elements.date.value,
        urgency: f.elements.urgency.value, contact: f.elements.contact.value.trim(), lang: f.elements.lang.value, desc: f.elements.desc.value, key: f.elements.key.value.trim(), consent: f.elements.consent.checked
      };
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) { out.innerHTML = '<div class="msg err">' + esc(errText("email")) + "</div>"; return; }
      if (!d.name || !d.country || !d.city || !d.desc) { out.innerHTML = '<div class="msg err">' + esc(errText("missing")) + "</div>"; return; }
      if (!d.contact || !f.elements.access.checked) { out.innerHTML = '<div class="msg err">' + esc(t("e_access")) + "</div>"; return; }
      if (!d.consent) { out.innerHTML = '<div class="msg err">' + esc(errText("consent")) + "</div>"; return; }
      d.desc = d.desc + "\n\n[Site contact: " + d.contact + "]\n[Client confirmed: site access, pass, induction, permits and escort will be arranged by the client]"; delete d.contact;
      btn.disabled = true; btn.textContent = t("sending");
      readFiles(f.elements.files.files).then(function (files) { d.files = files; return call(d); }).then(function (res) {
        if (!res.ok) { out.innerHTML = '<div class="msg err">' + esc(errText(res.err)) + "</div>"; if (res.err === "key_needed") { hk.checked = true; syncKey(); $("#f-key").focus(); } return; }
        count("inspection-request");
        store("qe-portal-email", d.email); $("#l-email").value = d.email;
        var html = '<div class="msg ok">' + esc(t("okNew")) + '</div><div class="keybox"><div>' + esc(t("yourId")) + ':</div><code>' + esc(res.id) + "</code>";
        if (res.key) {
          store("qe-portal-key", res.key); $("#l-key").value = res.key; $("#f-key").value = res.key;
          html += '<div style="margin-top:10px">' + esc(t("yourKey")) + ':</div><code id="newkey">' + esc(res.key) + '</code> <button type="button" class="btn" id="copykey">' + esc(t("copy")) + '</button><p style="margin:8px 0 0;color:#C9CCD2">' + esc(t("keyNote")) + "</p>";
        }
        html += '</div><button type="button" class="btn dark" id="gomine">' + esc(t("toMine")) + "</button>";
        out.innerHTML = html; f.reset(); fillSelects(); $("#f-email").value = d.email; $("#f-key").value = store("qe-portal-key") || ""; hk.checked = !!store("qe-portal-key"); syncKey();
        var c = $("#copykey"); if (c) c.addEventListener("click", function () { try { navigator.clipboard.writeText(res.key); c.textContent = t("copied"); } catch (e) {} });
        $("#gomine").addEventListener("click", function () { show("mine"); });
        out.scrollIntoView({ behavior: "smooth", block: "start" });
      }).catch(function (e) { out.innerHTML = '<div class="msg err">' + esc(errText(e === "big" ? "big" : "net")) + "</div>"; })
        .then(function () { btn.disabled = false; btn.textContent = t("send"); });
    });

    var mine = null;
    function loadMine() {
      var email = $("#l-email").value.trim(), key = $("#l-key").value.trim();
      if (!email || !key) { renderMine(); return; }
      $("#mine-out").innerHTML = "";
      call({ action: "insp_list", email: email, key: key }).then(function (res) {
        if (!res.ok) { mine = null; $("#mine-out").innerHTML = '<div class="msg err">' + esc(errText(res.err)) + "</div>"; renderMine(); return; }
        store("qe-portal-email", email); store("qe-portal-key", key); mine = res.items; renderMine();
      }).catch(function () { $("#mine-out").innerHTML = '<div class="msg err">' + esc(errText("net")) + "</div>"; });
    }
    function renderMine() {
      var box = $("#mine-list"), loginBox = $("#loginbox");
      if (!mine) { loginBox.hidden = false; box.innerHTML = ""; $("#logout").hidden = true; return; }
      loginBox.hidden = true; $("#logout").hidden = false;
      if (!mine.length) { box.innerHTML = '<p class="note">' + esc(t("noReq")) + "</p>"; return; }
      box.innerHTML = mine.map(function (r) {
        var idx = STATUS.indexOf(r.status), st = t("st")[r.status] || r.status;
        var cls = r.status === "Cancelled" ? "s-cancelled" : (r.status === "Report ready" || r.status === "Closed") ? "s-ready" : "s-active";
        var track = STATUS.slice(0, 7).map(function (s, i) { return '<i class="' + (idx >= i ? "on" : "") + '"></i>'; }).join("");
        var kv = [[t("created"), r.created], [t("place"), [r.city, r.country].filter(Boolean).join(", ")], [t("prefDate"), r.date], [t("inspector"), r.inspector], [t("quote"), r.quote], [t("updated"), r.updated]]
          .filter(function (x) { return x[1]; }).map(function (x) { return "<div><b>" + esc(x[0]) + "</b>" + esc(x[1]) + "</div>"; }).join("");
        var links = (r.checklist ? '<a class="btn line" target="_blank" rel="noopener" href="' + esc(r.checklist) + '">' + esc(t("checklist")) + "</a>" : "") +
          (r.report ? '<a class="btn" target="_blank" rel="noopener" href="' + esc(r.report) + '">' + esc(t("report")) + "</a>" : "");
        return '<article class="req-card"><div class="req-head"><h3>' + esc(r.id) + " · " + esc((t("types")[EN.types.indexOf(r.type)]) || r.type) + '</h3><span class="badge ' + cls + '">' + esc(st) + "</span></div>" +
          (r.status !== "Cancelled" ? '<div class="track">' + track + "</div>" : "") + '<div class="kv">' + kv + "</div>" +
          (r.reply ? "<div><b>" + esc(t("fromUs")) + ':</b><div class="thread">' + esc(r.reply) + "</div></div>" : "") +
          (r.messages ? "<div><b>" + esc(t("yourMsgs")) + ':</b><div class="thread">' + esc(r.messages) + "</div></div>" : "") +
          (links ? "<div>" + links + "</div>" : "") +
          '<form class="row2 msgform" data-id="' + esc(r.id) + '"><input name="text" maxlength="1000" placeholder="' + esc(t("msgPh")) + '" required><button class="btn dark">' + esc(t("msgSend")) + "</button></form></article>";
      }).join("");
      box.querySelectorAll(".msgform").forEach(function (fm) {
        fm.addEventListener("submit", function (ev) {
          ev.preventDefault(); var b = fm.querySelector("button"); b.disabled = true;
          call({ action: "insp_msg", email: $("#l-email").value.trim(), key: $("#l-key").value.trim(), id: fm.dataset.id, text: fm.elements.text.value })
            .then(function (res) { if (res.ok) { count("inspection-message"); loadMine(); } else { b.disabled = false; alertBox(errText(res.err)); } })
            .catch(function () { b.disabled = false; alertBox(errText("net")); });
        });
      });
    }
    function alertBox(m) { $("#mine-out").innerHTML = '<div class="msg err">' + esc(m) + "</div>"; }
    window.QE_RENDER_MINE = renderMine;
    $("#loginform").addEventListener("submit", function (ev) { ev.preventDefault(); loadMine(); });
    $("#logout").addEventListener("click", function () { store("qe-portal-key", null); $("#l-key").value = ""; $("#f-key").value = ""; mine = null; $("#mine-out").innerHTML = ""; renderMine(); });
    show(location.hash === "#mine" ? "mine" : "new");
  }
  apply();
})();
