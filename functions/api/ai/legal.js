// Register of legal and other requirements (ISO 45001 6.1.3, evaluated under 9.1.2), assembled without a model call.
// Only well established laws are named, for the United Kingdom, the United States and the EU. For any other country the
// reference is left for the client to fill in: a law is never guessed.
import { LIB } from "./legal-countries.js";
const str = (v, n = 1500) => String(v ?? "").trim().slice(0, n);
const FILL = "To be identified for this country";
const COUNTRY = { az: "Azerbaijan", uk: "United Kingdom (Great Britain)", us: "United States (federal OSHA)", ru: "Russia", kz: "Kazakhstan", uz: "Uzbekistan", by: "Belarus", tr: "Turkey", de: "Germany", sa: "Saudi Arabia", ae: "United Arab Emirates", eu:"European Union", other: "" };

// id: [activity (null = applies to every employer), topic, what has to be done, evidence, UK, US, EU]
const ROWS = [
  [null, "General duties of the employer", "Provide safe plant, systems of work, information, training and supervision", "Signed HSE policy, organisation chart, training records", "Health and Safety at Work etc. Act 1974", "OSH Act 1970, section 5(a)(1)", "Directive 89/391/EEC"],
  [null, "Risk assessment and prevention", "Assess risks, apply controls, record them and review after change or incident", "Risk assessments with review dates", "Management of Health and Safety at Work Regulations 1999", "29 CFR 1910.132(d) (hazard assessment for PPE) and the standard for each hazard", "Directive 89/391/EEC, Articles 6 and 9"],
  [null, "Accident reporting and records", "Record events and report the notifiable ones to the authority within the legal time limit", "Accident book, reports sent, investigation reports", "RIDDOR 2013", "29 CFR 1904", "Directive 89/391/EEC, Article 9"],
  [null, "Emergencies, fire and evacuation", "Plan for fire and emergencies, provide equipment, train and drill", "Emergency plan, drill records, extinguisher inspections", "Regulatory Reform (Fire Safety) Order 2005 (England and Wales)", "29 CFR 1910.38 and 1910.157; 1926 Subpart F", "Directive 89/391/EEC, Article 8"],
  [null, "First aid", "Provide first-aid equipment and trained persons suited to the risks", "First-aider certificates, kit checks", "Health and Safety (First-Aid) Regulations 1981", "29 CFR 1910.151; 1926.50", "Directive 89/654/EEC"],
  [null, "Personal protective equipment", "Select, provide, maintain and enforce suitable protective equipment", "PPE issue records, inspection tags", "Personal Protective Equipment at Work Regulations 1992", "29 CFR 1910 Subpart I; 1926 Subpart E", "Directive 89/656/EEC"],
  [null, "Work equipment", "Keep tools and machines suitable, guarded, maintained and used by competent people", "Inspection and maintenance records", "Provision and Use of Work Equipment Regulations 1998", "29 CFR 1910 Subpart O; 1926 Subpart I", "Directive 2009/104/EC"],
  ["construction", "Construction site management", "Appoint duty holders, plan and coordinate the work, provide welfare", "Construction phase plan, appointments, welfare checks", "Construction (Design and Management) Regulations 2015", "29 CFR 1926", "Directive 92/57/EEC"],
  ["height", "Work at height", "Avoid where possible, prevent falls, inspect access equipment, plan rescue", "Scaffold inspection tags, harness inspection, rescue plan", "Work at Height Regulations 2005", "29 CFR 1926 Subparts L, M and X; 1910 Subpart D", "Directive 2009/104/EC, Annex II, section 4"],
  ["lifting", "Lifting operations", "Plan each lift, use certified equipment and competent people", "Lift plans, thorough examination certificates, operator licences", "Lifting Operations and Lifting Equipment Regulations 1998", "29 CFR 1926 Subpart CC; 1910.179 and 1910.184", "Directive 2009/104/EC, Annex II, section 3"],
  ["excavation", "Excavation and buried services", "Locate services, support or batter the sides, keep people and plant away from the edge", "Permit to dig, service scans, daily inspection record", "Construction (Design and Management) Regulations 2015, regulation 22", "29 CFR 1926 Subpart P", "Directive 92/57/EEC, Annex IV"],
  ["confined", "Confined spaces", "Avoid entry where possible; permit, gas testing, attendant and rescue arrangements", "Entry permits, gas test records, rescue plan", "Confined Spaces Regulations 1997", "29 CFR 1910.146; 1926 Subpart AA", "Directive 89/391/EEC and 92/57/EEC, Annex IV"],
  ["hot", "Hot work and flammable atmospheres", "Control ignition sources, permit, gas test and fire watch", "Hot work permits, gas test records", "Dangerous Substances and Explosive Atmospheres Regulations 2002", "29 CFR 1910 Subpart Q; 1926 Subpart J", "Directive 1999/92/EC"],
  ["electrical", "Electrical safety and isolation", "Competent persons, isolation and proof of dead, inspected equipment", "Isolation certificates, test records, authorisations", "Electricity at Work Regulations 1989", "29 CFR 1910.147 and 1910 Subpart S; 1926 Subpart K", "Directive 2009/104/EC"],
  ["chemicals", "Hazardous substances", "Keep safety data sheets, assess exposure, control it and monitor health", "Substance register, safety data sheets, exposure assessments", "Control of Substances Hazardous to Health Regulations 2002", "29 CFR 1910.1200, 1910.134 and 1910 Subpart Z", "Directive 98/24/EC and Regulation (EC) 1907/2006 (REACH)"],
  ["asbestos", "Asbestos", "Identify before work, do not disturb without the required licence, training and controls", "Asbestos survey and register, training records", "Control of Asbestos Regulations 2012", "29 CFR 1910.1001; 1926.1101", "Directive 2009/148/EC"],
  ["noise", "Noise", "Assess exposure, reduce at source, provide hearing protection and health checks", "Noise assessment, audiometry records", "Control of Noise at Work Regulations 2005", "29 CFR 1910.95; 1926.52", "Directive 2003/10/EC"],
  ["vehicles", "Vehicles and mobile plant", "Separate people and vehicles, competent drivers, daily checks", "Traffic plan, licences, pre-use checklists", "Workplace (Health, Safety and Welfare) Regulations 1992, regulation 17", "29 CFR 1910.178; 1926 Subpart O", "Directive 2009/104/EC"],
  ["manual", "Manual handling", "Avoid or mechanise hazardous handling and assess what remains", "Handling assessments, lifting aids, training", "Manual Handling Operations Regulations 1992", "OSH Act 1970, section 5(a)(1) (general duty)", "Directive 90/269/EEC"],
  ["environment", "Waste, spills and discharges", "Classify, store and transfer waste lawfully; prevent pollution of soil and water", "Waste transfer notes, permits, spill records", "Environmental Protection Act 1990", "40 CFR (EPA), including parts 112 and 262", "Directive 2008/98/EC"]
];
const ACTIVITIES = new Set(ROWS.map(r => r[0]).filter(Boolean));

// Columns of the register, the same order as the owner's compliance register.
const KEYS = ["no", "requirement", "edition_or_update_period", "subject_of_requirement", "applicable_department", "applicable_activity", "how_compliance_is_checked", "evidence_or_record", "compliance_status", "identified_gap", "action", "responsible_person", "due_date", "official_source", "status"];
const row = values => Object.fromEntries(KEYS.map((k, i) => [k, values[i] ?? ""]));
const PLACE = { construction: ["Projects / Production", "Construction work"], height: ["Production / HSE", "Work at height"], lifting: ["Production / Maintenance", "Lifting"], excavation: ["Projects", "Excavation"], confined: ["Production / HSE", "Confined space entry"], hot: ["Production", "Welding and cutting"], electrical: ["Electrical / Maintenance", "Electrical work"], chemicals: ["Stores / Production", "Use and storage of chemicals"], asbestos: ["Projects / HSE", "Work that may disturb asbestos"], noise: ["Production / HSE", "Noisy work"], vehicles: ["Logistics", "Transport and mobile plant"], manual: ["All departments", "Handling of loads"], environment: ["Production / Stores", "Waste and discharges"] };
const SOURCE = { uk: "https://www.legislation.gov.uk/", us: "https://www.osha.gov/laws-regs", eu: "https://eur-lex.europa.eu/", other: "To be identified" };

// Azerbaijan: [activity, requirement, edition, subject, department, activities, check, action, responsible, source]
// Checked by web search on AZ_CHECKED. Numbers and dates are only those seen in the sources; the rest is marked to be confirmed.
const AZ_CHECKED = "24.12.2026";
const CONFIRM = "Qüvvədə olan redaksiya (dəqiqləşdirilməli)";
const AZ = [
  [null, "Azərbaycan Respublikasının Əmək Məcəlləsi", "01.02.1999 (qüvvədə 02.07.1999); son dəyişikliklər 2026 (354-VIIQD, 367-VIIQD)", "Əməyin mühafizəsi, iş vaxtı, təlimatlandırma, işəgötürənin vəzifələri", "Bütün şöbələr", "Bütün işlər", "Maddələr üzrə tələblərin tətbiqi yoxlanılır", "Əmək qanunvericiliyi üzrə tələbləri nəzərdən keçirmək; vəzifə və əməyin mühafizəsi təlimatlarını yeniləmək", "Direktor / SƏTƏM", "https://e-qanun.az/framework/46943"],
  [null, "Əmək Məcəlləsi, maddə 223: əməyin mühafizəsi xidmətləri", "Rəsmi mətn (e-qanun.az, 24.12.2026)", "İşçi sayı 50-dən çox olduqda xidmət və əməyin mühafizəsi mühəndisi; 500-dən çox olduqda rəhbərin əməyin mühafizəsi üzrə müavini; 50-dən az olduqda biliyi olan işçiyə həvalə edilir", "Direktorluq / HR", "Bütün işlər", "Ştat cədvəli və əmrlər yoxlanılır", "Ştat vahidini və ya məsul işçini əmrlə təyin etmək", "Direktor / HR", "https://e-qanun.az/framework/46943"],
  [null, "Əmək Məcəlləsi, maddə 219: əməyin mühafizəsi üzrə təlim və təlimat", "Rəsmi mətn (e-qanun.az, 24.12.2026)", "Zərərli, ağır və yüksək təhlükəli işlərdə ən azı 3 ayda bir, digərlərində ildə bir təlimat; ilkin təlimatsız işə buraxılmır; rəhbərlər 3 ildə bir ixtisasartırma keçir", "HR / SƏTƏM", "Bütün işlər", "Təlimat qeydləri və sertifikatlar yoxlanılır", "Təlim və təlimat qrafikini hazırlamaq, qeydiyyatı aparmaq", "SƏTƏM / HR", "https://e-qanun.az/framework/46943"],
  [null, "Əmək Məcəlləsi, maddə 217: istehsalatda bədbəxt hadisələrin araşdırılması", "Rəsmi mətn (e-qanun.az, 24.12.2026)", "Ağırlıq dərəcəsindən asılı olmayaraq hadisə günü dövlət nəzarəti orqanına dərhal məlumat verilməsi və araşdırma", "SƏTƏM / HR", "Bütün fəaliyyətlər", "Hadisə jurnalı və bildirişlər yoxlanılır", "Dərhal bildiriş qaydasını və məsul şəxsi müəyyən etmək", "SƏTƏM", "https://e-qanun.az/framework/46943"],
  [null, "Əmək Məcəlləsi, maddə 226: icbari tibbi müayinələr", "Rəsmi mətn (e-qanun.az, 24.12.2026)", "Ağır, zərərli və təhlükəli istehsalatlarda ilkin və vaxtaşırı müayinə işəgötürənin hesabına", "HR / SƏTƏM", "Zərərli və təhlükəli işlər", "Müayinə arayışları və siyahı yoxlanılır", "Müayinə olunacaq vəzifələrin siyahısını və qrafiki hazırlamaq", "HR", "https://e-qanun.az/framework/46943"],
  [null, "Azərbaycan Respublikasının İnzibati Xətalar Məcəlləsi", "29.12.2015 (qüvvədə 01.03.2016)", "Əməyin mühafizəsi və sığorta tələblərinin pozulmasına görə məsuliyyət", "Direktorluq / HR / SƏTƏM", "Bütün fəaliyyətlər", "Pozuntu riskləri qiymətləndirilir", "Pozuntuların qarşısını almaq üçün məsul şəxsləri təyin etmək", "Direktor / SƏTƏM", "https://e-qanun.az/framework/46960"],
  [null, "İstehsalatda bədbəxt hadisələr və peşə xəstəliklərindən icbari sığorta haqqında Qanun (999-IIIQ, 2010)", "Son dəyişiklik 14.07.2026 (463-VIIQD); NK qərarı 256, 03.08.2026", "Hər işçinin icbari sığortası; əmək qabiliyyətinin itirilməsi dərəcəsi", "HR / Maliyyə", "Bütün fəaliyyətlər", "Sığorta müqaviləsi və işçi siyahısı yoxlanılır", "Bütün işçilərin sığortalandığını təmin etmək", "HR", "https://e-qanun.az/framework/19789"],
  [null, "İstehsalatda baş verən bədbəxt hadisələrin təhqiqi və uçota alınması Qaydaları", "NK qərarı 27, 28.02.2000 (sonrakı dəyişikliklər dəqiqləşdirilməli); Əmək Məcəlləsi, maddə 217", "Hadisələrin bildirilməsi, təhqiqi, aktlaşdırılması və uçotu", "SƏTƏM / HR", "Bütün fəaliyyətlər", "Hadisə jurnalı və təhqiqat aktları yoxlanılır", "Hadisə barədə məlumat və təhqiqat proseduru hazırlamaq", "SƏTƏM", "https://nk.gov.az/"],
  [null, "İcbari tibbi müayinələr və narkoloji arayış tələbləri (\"Narkoloji xidmət və nəzarət haqqında\" Qanun ilə bağlı dəyişikliklər)", "2026 (DOST, 19.05.2026)", "Ağır, zərərli və təhlükəli işlərdə tibbi arayışsız işə qəbulun qadağası; işəgötürənin hesabına dövri müayinə", "HR / SƏTƏM", "Zərərli və təhlükəli işlər", "Vəzifələr üzrə müayinə siyahısı yoxlanılır", "İşçilərin siyahısını hazırlamaq; ilkin və dövri müayinələri planlaşdırmaq", "HR / SƏTƏM", "https://dost.gov.az/en/news/1515"],
  [null, "Yanğın təhlükəsizliyi haqqında Qanun (313-IQ)", "10.06.1997; e-qanun.az-da qüvvədədir (24.12.2026)", "Yanğın təhlükəsizliyi tədbirləri, yanğınsöndürənlər, təxliyə, təlim", "Bütün şöbələr", "Bütün fəaliyyətlər", "Yanğın planı və avadanlıq yoxlanılır", "Yanğın risklərini qiymətləndirmək; yanğınsöndürənlərin sayını və yerləşməsini yoxlamaq", "SƏTƏM / İnzibati şöbə", "https://e-qanun.az/framework/3935"],
  [null, "Texniki təhlükəsizlik haqqında Qanun (733-IQ)", "02.11.1999; son dəyişiklik 14.02.2025 (139-VIIQD); e-qanun.az-da qüvvədədir (24.12.2026)", "Təhlükə potensiallı obyektlər, texniki qurğular və maşınların təhlükəsizliyi, ekspertiza", "Texniki xidmət / SƏTƏM", "İstehsalat və avadanlıqla işlər", "Obyektin təsnifatı və ekspertiza sənədləri yoxlanılır", "Obyektin təhlükə potensiallı olub-olmadığını müəyyən etmək", "Texniki rəhbər", "https://e-qanun.az/framework/21"],
  [null, "BƏT-in 187 saylı Konvensiyası (əməyin mühafizəsinin təşviqi çərçivəsi)", "Ratifikasiya sənədi 03.06.2026-da təqdim edilib", "Milli əməyin mühafizəsi siyasəti və təbliğedici mədəniyyət", "Direktorluq / SƏTƏM", "Bütün fəaliyyətlər", "SƏTƏM siyasəti ilə uyğunluq yoxlanılır", "Siyasəti nəzərdən keçirmək", "SƏTƏM", "https://www.ilo.org/resource/news/azerbaijan-ratifies-all-fundamental-conventions"],
  ["electrical", "Elektroenergetika haqqında Qanun (858-VIQ, 11.04.2023)", "01.01.2024-dən qüvvədə", "Elektrik təsərrüfatı subyektləri və istehlakçıların öhdəlikləri", "Elektrik şöbəsi / Texniki xidmət", "Elektrik quraşdırılması, sınaq, təmir", "Elektrik təsərrüfatı sənədləri yoxlanılır", "Səlahiyyətli işçiləri təyin etmək; enerji təcridi qaydasını tətbiq etmək", "Texniki rəhbər / SƏTƏM", "https://meclis.gov.az/documents/858-VIQ.pdf"],
  ["electrical", "Elektrik qurğularının istismarında təhlükəsizlik qaydaları", CONFIRM, "Elektrik qurğuları, torpaqlama, sınaq və buraxılış qrupları", "Elektrik şöbəsi", "Elektrik işləri", "İşçilərin səriştəsi və avadanlıq yoxlanılır", "Tətbiq olunan qaydanı rəsmi mənbədə müəyyən etmək", "Texniki rəhbər", "https://e-qanun.az/"],
  ["lifting", "Qaldırıcı qurğuların təhlükəsiz istismarı qaydaları (Texniki təhlükəsizlik qanunvericiliyi)", CONFIRM, "Kranlar, yükqaldırma vasitələri, operator və sapançı səriştəsi", "İstehsalat / Anbar", "Qaldırma və yükləmə işləri", "Texniki baxış, pasport və operator sənədləri yoxlanılır", "Baxış və sınaq sənədlərini yoxlamaq; səriştəli heyət təyin etmək", "Texniki rəhbər", "https://fhn.gov.az/"],
  ["environment", "Ətraf mühitin mühafizəsi haqqında Qanun (678-IQ)", "08.06.1999; dəyişikliklər, o cümlədən 24.06.2023 (928-VIQD); e-qanun.az-da qüvvədədir (24.12.2026)", "Ətraf mühitin mühafizəsinin hüquqi, iqtisadi və sosial əsasları", "İstehsalat / SƏTƏM", "Ətraf mühitə təsir edən işlər", "İcazələr və monitorinq qeydləri yoxlanılır", "Ətraf mühit aspektlərini müəyyən etmək", "SƏTƏM", "https://e-qanun.az/framework/3852"],
  ["environment", "Tullantılar haqqında Qanun (514-IQ)", "30.06.1998; dəyişikliklər, o cümlədən 24.06.2023 (928-VIQD); e-qanun.az-da qüvvədədir (24.12.2026)", "Tullantıların toplanması, saxlanması, daşınması və utilizasiyası", "İstehsalat / Anbar", "Tullantı yaradan işlər", "Tullantıların ayrılması və təhvil sənədləri yoxlanılır", "Tullantıları növlər üzrə ayırmaq və təhvil sənədlərini saxlamaq", "İstehsalat / SƏTƏM", "https://e-qanun.az/framework/3186"],
  ["vehicles", "Yol hərəkəti haqqında Qanun (517-IQ)", "03.07.1998; son dəyişiklik 14.07.2026 (471-VIIQD); e-qanun.az-da qüvvədədir (24.12.2026)", "Nəqliyyat vasitələri, sürücülər və yol hərəkətinin təhlükəsizliyi", "Logistika", "Daşıma və sahə işləri", "Sürücü və nəqliyyat sənədləri yoxlanılır", "Sürücü və nəqliyyat sənədlərini yoxlamaq; hərəkət sxemi hazırlamaq", "Logistika rəhbəri", "https://e-qanun.az/framework/3423"],
  ["construction", "Şəhərsalma və Tikinti Məcəlləsi, tikinti təhlükəsizliyi normaları (AzDTN)", "Son dəyişiklik 14.02.2025 (139-VIIQD); normalar dəqiqləşdirilməli", "Tikinti işlərinin təşkili və təhlükəsizliyi", "Layihə / SƏTƏM", "Tikinti işləri", "İcazələr və sahə yoxlamaları yoxlanılır", "Tikinti icazəsi və təhlükəsizlik planını hazırlamaq", "Layihə rəhbəri", "https://arxkom.gov.az/"],
  ...[["height", "Hündürlükdə işlər üzrə"], ["excavation", "Qazıntı işləri üzrə"], ["confined", "Qapalı məkanlarda işlər üzrə"], ["hot", "Odlu işlər üzrə"], ["chemicals", "Kimyəvi maddələrlə işlər üzrə"], ["asbestos", "Asbestlə işlər üzrə"], ["noise", "Səs-küy üzrə"], ["manual", "Yüklərin əl ilə daşınması üzrə"]]
    .map(([k, t]) => [k, t + " təhlükəsizlik tələbləri", CONFIRM, t + " risklərin idarə edilməsi, təlim və icazələr", "İstehsalat / SƏTƏM", t.replace(/ üzrə$/, ""), "Sahə yoxlaması və qeydlər yoxlanılır", "Tətbiq olunan normativ aktı müəyyən etmək; risk qiymətləndirməsi və təlimat hazırlamaq", "SƏTƏM", "https://e-qanun.az/"]),
  [null, "ISO 45001:2018", "2018; Dəyişiklik 1:2024", "Risklər, işçi iştirakı, təlim, audit, rəhbərliyin icmalı və davamlı təkmilləşdirmə", "Bütün şöbələr", "Bütün fəaliyyətlər", "Sistem tələbləri üzrə daxili audit aparılır", "SƏTƏM siyasətini, məqsədləri və proqramları təsdiq etmək", "SƏTƏM / Direktor", "https://www.iso.org/standard/63787.html"],
  [null, "Müştəri, layihə və sahə tələbləri", "Hər layihə üzrə", "Müştəri qaydaları, texniki şərtlər, sahə təlimatları və müqavilə öhdəlikləri", "Layihə / SƏTƏM", "Layihə işləri", "Müqavilə və sahə tələbləri yoxlanılır", "Müştəri və layihə tələblərini reyestrə daxil etmək", "Layihə rəhbəri / SƏTƏM", "Müqavilə və layihə sənədləri"],
  [null, "İstehsalçı təlimatları və avadanlıq pasportları", "Hər avadanlıq üzrə", "İstismar, texniki xidmət, yoxlama və təhlükəsizlik tələbləri", "Texniki xidmət", "Avadanlıqla işlər", "Pasport və təlimatlar mövcud olmalıdır", "Avadanlıq pasportlarını və təlimatlarını reyestrə daxil etmək", "Texniki rəhbər", "İstehsalçının rəsmi sənədləri"]
];
const AZ_EVIDENCE = "Müvafiq prosedurlar; təlimatlandırma və təlim qeydləri; yoxlama siyahıları; aktlar; sertifikatlar";
const AZ_GAP = "Faktiki sənədlər və sahə yoxlamaları əsasında qiymətləndirilməli";

const ISO_LINK = "https://www.iso.org/standard/63787.html", AMD_LINK = "https://www.iso.org/standard/88409.html", OHSAS_LINK = "https://www.iso.org/home/insights-news/resources/iso-45001-explained-what-it-is.html", ILO_LINK = "https://www.ilo.org/global/topics/safety-and-health-at-work/lang--en/index.htm";
function standards(az) {
  const list = az ? [
    ["ISO 45001:2018", "Əsas istinad standartı", "SƏTƏM idarəetmə sisteminin əsas çərçivəsi", ISO_LINK, "4–10", "Kontekst, rəhbərlik, planlaşdırma, dəstək, əməliyyat, qiymətləndirmə, təkmilləşdirmə"],
    ["ISO 45001:2018/Amd 1:2024", "Dəyişiklik", "İqlim dəyişikliyi kontekst və maraqlı tərəflər üzrə nəzərə alınmalıdır", AMD_LINK, "4.1 və 4.2", "İqlim amillərinin nəzərə alınması"],
    ["OHSAS 18001:2007", "Geri götürülüb / tarixi", "Yalnız əvvəlki sənədlərin və keçid boşluqlarının təhlili üçün", OHSAS_LINK, "4.1–4.6", "Əvvəlki sistem tələbləri"],
    ["ILO-OSH 2001", "Rəhbər sənəd", "SƏTƏM sisteminin qurulması və təkmilləşdirilməsi üçün", ILO_LINK, "Bütün bölmələr", "Siyasət, təşkilat, planlaşdırma, tətbiq, qiymətləndirmə"],
    ["BƏT konvensiyaları və tövsiyələri", "Beynəlxalq mənbə", "Ratifikasiya milli qanunvericiliklə ayrıca yoxlanılmalıdır", ILO_LINK, "Müvafiq sənədlər", "Təhlükəsiz iş şəraiti və işçilərin sağlamlığı"]
  ] : [
    ["ISO 45001:2018", "Main reference standard", "Framework of the OH&S management system", ISO_LINK, "4–10", "Context, leadership, planning, support, operation, evaluation, improvement"],
    ["ISO 45001:2018/Amd 1:2024", "Amendment", "Climate change to be considered in context and interested parties", AMD_LINK, "4.1 and 4.2", "Consider climate-related factors"],
    ["OHSAS 18001:2007", "Withdrawn / historical", "Only for reviewing earlier documents and transition gaps", OHSAS_LINK, "4.1–4.6", "Former system requirements"],
    ["ILO-OSH 2001", "Guidance", "Guidance to set up and improve the OH&S system", ILO_LINK, "All sections", "Policy, organising, planning, implementation, evaluation"],
    ["ILO conventions and recommendations", "International source", "Check ratification against national law", ILO_LINK, "Relevant instruments", "Safe working conditions and workers' health"]
  ];
  return {
    international_standards: list.map(s => ({ document: s[0], standing: s[1], application: s[2], official_source: s[3] })),
    standards_and_ilo: list.map((s, i) => ({ no: i + 1, standard_or_document: s[0], standing: s[1], clause: s[4], requirement: s[5], application: s[2], compliance_status: az ? "Qiymətləndirmə tələb olunur" : "Assessment required", identified_gap: "", action: "", responsible_person: az ? "SƏTƏM" : "HSE", due_date: "", official_source: s[3] }))
  };
}

// What makes a library row weak: it only names the topic and leaves the act to be identified.
const weakRow = {
  az: r => r[2] === CONFIRM,
  lib: r => /применимые правила|applicable regulations and standards/i.test(r[1]),
  generic: col => r => !col || !r[col] || r[col] === FILL
};
// Claude is asked only for what the library lacks. Fewer named general acts than this counts as too little.
const ENOUGH_GENERAL = 6, MAX_AGE_DAYS = 180;
const notAnAct = /^(ISO 45001|Client and contract|Müştəri, layihə|İstehsalçı|Требования заказчика)/;
function coverage(code) {
  const col = { uk: 4, us: 5, eu: 6 }[code];
  if (code === "az") return { rows: AZ, weak: weakRow.az, checked: AZ_CHECKED };
  if (LIB[code]) return { rows: LIB[code].rows, weak: weakRow.lib, checked: LIB[code].checked };
  return { rows: ROWS, weak: weakRow.generic(col), checked: "", title: col ? col : 0 };
}

export function buildLegalRegister({ intake = {}, found = null }) {
  const code = Object.hasOwn(COUNTRY, intake.lr_country) ? intake.lr_country : "other";
  const name = code === "other" ? str(intake.lr_country_name, 120) : COUNTRY[code];
  if (!name) return { code: 200, fail: { status: "needs_clarification", missing_fields: ["lr_country_name"], questions: [{ field: "lr_country_name", question: "Which country is the work in?" }], message: "Please write the country." } };
  const az = code === "az";
  const lib = LIB[code];
  const picked = new Set(str(intake.lr_activities, 600).split(/\s*[;,]\s*/).filter(k => ACTIVITIES.has(k)));
  const col = { uk: 4, us: 5, eu: 6 }[code];
  const company = str(intake.lr_company, 200), owner = str(intake.lr_owner, 120), client = str(intake.lr_client, 600);
  let register;
  const weak = coverage(code).weak;
  const replaced = found?.length && !found.failed?.length;
  const use = r => (r[0] === null || picked.has(r[0])) && !(replaced && weak(r));
  if (az) {
    register = AZ.filter(use).map((r, i) => row([i + 1, r[1], r[2], r[1] === "Müştəri, layihə və sahə tələbləri" && client ? r[3] + ": " + client : r[3], r[4], r[5], r[6], AZ_EVIDENCE, "Qiymətləndirmə tələb olunur", AZ_GAP, r[7], r[8], "", r[9], "Açıq"]));
  } else if (lib) {
    register = lib.rows.filter(use).map((r, i) => row([i + 1, r[1], r[2], r[1] === lib.client && client ? r[3] + ": " + client : r[3], r[4], r[5], r[6], lib.evidence, lib.status, lib.gap, r[7], r[8], "", r[9], lib.open]));
  } else {
    register = ROWS.filter(use).map((r, i) => {
      const [department, activity] = PLACE[r[0]] || ["All departments", "All activities"];
      return row([i + 1, col ? r[col] : FILL, "Current consolidated version (verify)", r[1] + ": " + r[2], department, activity, "Compare documents and site practice with each requirement", r[3], "Assessment required", "To be evaluated from documents and site inspections", r[2], owner || "HSE Manager", "", SOURCE[code], "Open"]);
    });
    const extra = [["ISO 45001:2018, clauses 6.1.3 and 9.1.2", "2018", "Identify requirements, keep them current and evaluate compliance", "HSE", "All activities", "Internal audit against the standard", "Audit reports, evaluation records", SOURCE.other === "" ? "" : ISO_LINK],
      ["Client and contract requirements", "Each project", "Client rules, specifications and site instructions" + (client ? ": " + client : ""), "Projects / HSE", "Project work", "Check the contract and site requirements", "Contract, site rules, permits", "Contract documents"]];
    for (const e of extra) register.push(row([register.length + 1, e[0], e[1], e[2], e[3], e[4], e[5], e[6], "Assessment required", "To be evaluated", "List the requirements and check them", owner || "HSE Manager", "", e[7], "Open"]));
  }
  if (found?.length) {
    // Library rows stay first; rows found by the search are added; client and standard rows close the register.
    const tail = register.filter(r => notAnAct.test(r.requirement)), own = register.filter(r => !notAnAct.test(r.requirement));
    const same = s => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ""), have = new Set(register.map(r => same(r.requirement)));
    const rows = found.map(x => row([0, x.requirement, x.edition_or_update_period, x.subject_of_requirement, x.applicable_department, x.applicable_activity, x.how_compliance_is_checked, x.evidence_or_record,
      az ? "Qiymətləndirmə tələb olunur" : lib ? lib.status : "Assessment required", az ? AZ_GAP : lib ? lib.gap : "To be evaluated from documents and site inspections", x.action, x.responsible_person, "",
      x.official_source + (x.link_confirmed ? "" : az ? " (link yoxlanılmalıdır)" : " (link to be confirmed)"), az ? "Açıq" : lib ? lib.open : "Open"]));
    register = [...own, ...rows.filter(r => !have.has(same(r.requirement)) && !notAnAct.test(r.requirement)), ...tail].map((r, i) => ({ ...r, no: i + 1 }));
  }
  const missing = [];
  if (found?.length) missing.push("Part of the register was added by an automatic search on " + new Date().toISOString().slice(0, 10) + ": check those rows against the official text before use; the list may be incomplete");
  if (found?.failed?.length) missing.push("The search did not finish for: " + found.failed.join("; ") + ". Create the register again or check these areas separately");
  if (az) missing.push("Azerbaijan library checked on " + AZ_CHECKED + ": confirm each row against the official text on e-qanun.az, especially rows marked dəqiqləşdirilməli");
  if (!company) missing.push("Company or project the register covers");
  if (!owner) missing.push("Person responsible for the register");
  if (lib) missing.push(lib.missing);
  if (!col && !az && !lib && !found?.length) missing.push("Legal reference for every row: the national law of " + name);
  if (!picked.size) missing.push("Activities of the company: only the general requirements are listed");
  if (!client) missing.push("Client, contract and permit requirements");
  const doc = {
    title: (company ? company + " - " : "") + (az ? "Qanuna uyğunluq reyestri (Legal compliance register)" : lib ? lib.title : "Legal Compliance Register - " + name),
    register_number: str(intake.document_no, 80) || "REG-001",
    legal_register: register,
    ...standards(az),
    how_to_use: az ? [
      "Məqsəd: bu reyestr ilkin hüquqi və digər tələblərin müəyyən edilməsi və uyğunluğun qiymətləndirilməsi üçündür",
      "Vacib: rəsmi mənbələrin qüvvədə olan redaksiyası hər yeniləmə zamanı yoxlanılmalıdır",
      "Status: boşluqlar faktiki sənədlər və sahə yoxlamaları əsasında doldurulmalıdır",
      "Yenilənmə: ən azı ildə bir dəfə və qanunvericilik, fəaliyyət və ya avadanlıq dəyişdikdə"
    ] : lib ? lib.how : ["Purpose: identify the legal and other requirements and evaluate compliance", "Important: check the current official text at every review", "Status: fill in the gaps from real documents and site inspections", "Review: at least once a year and when the law, activities or equipment change"],
    missing_information: missing
  };
  const facts = Object.fromEntries(Object.entries(intake).filter(([k, v]) => /^(lr_|document_no$)/.test(k) && typeof v === "string").map(([k, v]) => [k, str(v, 1500)]));
  return { doc, facts, model: found?.length ? "QHSE Expert library + Claude search" : "QHSE Expert library (rule-based)" };
}

// What the live search has to add, or null when the library is enough.
export function legalSearchRequest(intake = {}) {
  const code = Object.hasOwn(COUNTRY, intake.lr_country) ? intake.lr_country : "other";
  const country = code === "other" ? str(intake.lr_country_name, 120) : COUNTRY[code];
  if (!country) return null;
  const picked = str(intake.lr_activities, 600).split(/\s*[;,]\s*/).filter(k => ACTIVITIES.has(k));
  const { rows, weak, checked, title } = coverage(code);
  const named = rows.filter(r => !weak(r) && !notAnAct.test(r[1]));
  const [d, m, y] = String(checked || "").split(".").map(Number);
  const stale = !!y && Date.now() - Date.UTC(y, m - 1, d) > MAX_AGE_DAYS * 864e5;
  const core = stale || named.filter(r => r[0] === null).length < ENOUGH_GENERAL;
  const activities = stale ? picked : picked.filter(a => !named.some(r => r[0] === a));
  if (!core && !activities.length) return null;
  const known = stale ? [] : named.filter(r => r[0] === null || picked.includes(r[0])).map(r => rows === ROWS ? r[title] : r[1]);
  return { country, language: code === "az" ? "Azerbaijani" : LIB[code]?.language || "English", activities, core, known };
}