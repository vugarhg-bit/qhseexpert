// HSE KPI report: inputs, formulas, traffic light and texts (EN / AZ / RU). No browser code here (tested in node).
export const LANGS = ["en", "az", "ru"];
export const FIELDS = [["s", "work"], ["hours"], ["s", "injuries"], ["fat"], ["lti"], ["mtc"], ["fa"], ["days"], ["s", "proactive"], ["nm"], ["obs"],
  ["s", "training"], ["trP"], ["trD"], ["s", "inspections"], ["inP"], ["inD"], ["acN"], ["acC"], ["s", "emergency"], ["drP"], ["drD"], ["s", "environment"], ["wst"], ["rec"], ["spl"]];
export const KEYS = FIELDS.filter(f => f[0] !== "s").map(f => f[0]);
// A blank injury or spill cell means "none happened". A blank cell of any other field means "not recorded".
export const ZERO_WHEN_BLANK = ["fat", "lti", "mtc", "fa", "days", "spl"];
// count: num * mult / hours. percent: num / den * 100. total: the number itself.
export const KPIS = [
  { id: "ltifr", dir: "low", t: 1, d: 2, num: ["lti", "fat"], mult: 1e6 },
  { id: "trir", dir: "low", t: 1.5, d: 2, num: ["fat", "lti", "mtc"], mult: 2e5 },
  { id: "sr", dir: "low", t: 30, d: 1, num: ["days"], mult: 1e6 },
  { id: "fat", dir: "low", t: 0, d: 0, num: ["fat"] },
  { id: "spl", dir: "low", t: 0, d: 0, num: ["spl"] },
  { id: "nm", dir: "high", t: 50, d: 1, num: ["nm"], mult: 2e5 },
  { id: "obs", dir: "high", t: 400, d: 0, num: ["obs"], mult: 2e5 },
  { id: "tr", dir: "high", t: 95, d: 1, num: ["trD"], den: "trP" },
  { id: "ins", dir: "high", t: 90, d: 1, num: ["inD"], den: "inP" },
  { id: "ac", dir: "high", t: 85, d: 1, num: ["acC"], den: "acN" },
  { id: "dr", dir: "high", t: 100, d: 0, num: ["drD"], den: "drP" },
  { id: "rec", dir: "high", t: 60, d: 1, num: ["rec"], den: "wst" },
];
export const PERIODS = ["year", "q1", "q2", "q3", "q4"];
export const monthsOf = p => p === "year" ? [...Array(12).keys()] : [0, 1, 2].map(i => (Number(p[1]) - 1) * 3 + i);
export const emptyData = () => Object.fromEntries(KEYS.map(k => [k, Array(12).fill(null)]));
export const defaultTargets = () => Object.fromEntries(KPIS.map(k => [k.id, k.t]));
export const freshState = year => ({ company: "", year: String(year), period: "year", data: {}, targets: defaultTargets(), off: [] });
const num = v => (v === null || v === undefined || v === "" || !Number.isFinite(Number(v)) || Number(v) < 0) ? null : Number(v);

// Totals of the months that have hours worked. null = the field was never filled in these months.
export function totals(data, months) {
  const used = months.filter(i => num(data.hours?.[i]) > 0), out = { n: used.length };
  for (const k of KEYS) {
    const vals = used.map(i => num(data[k]?.[i])).filter(v => v !== null);
    out[k] = vals.length ? vals.reduce((a, b) => a + b, 0) : (used.length && ZERO_WHEN_BLANK.includes(k) ? 0 : null);
  }
  return out;
}
export function valueOf(k, s) {
  if (!s.n || k.num.some(f => s[f] === null)) return null;
  const top = k.num.reduce((a, f) => a + s[f], 0);
  if (k.den) return s[k.den] > 0 ? top / s[k.den] * 100 : null;
  return k.mult ? top * k.mult / s.hours : top;
}
export function statusOf(k, value, target) {
  if (value === null) return "na";
  if (k.dir === "low") return value <= target ? "good" : target > 0 && value <= target * 1.15 ? "warn" : "crit";
  return value >= target ? "good" : value >= target * 0.9 ? "warn" : "crit";
}
export function evaluate(state, period = state.period) {
  const data = state.data[state.year] || emptyData(), sums = totals(data, monthsOf(period));
  const rows = KPIS.filter(k => !state.off.includes(k.id)).map(k => {
    const value = valueOf(k, sums), target = num(state.targets[k.id]) ?? k.t;
    return { k, id: k.id, value, target, status: statusOf(k, value, target) };
  });
  const count = { good: 0, warn: 0, crit: 0, na: 0 };
  rows.forEach(r => count[r.status]++);
  const known = count.good + count.warn + count.crit, fatal = sums.fat > 0;
  // Fewer than three known indicators say nothing about the whole.
  const score = known >= 3 ? Math.round((count.good * 100 + count.warn * 50) / known) : null;
  const level = fatal ? "crit" : score === null ? "na" : score >= 80 ? "good" : score >= 60 ? "warn" : "crit";
  // What to do first: a death, then red, then amber.
  const todo = rows.filter(r => r.status === "crit" || r.status === "warn").sort((a, b) => (b.id === "fat") - (a.id === "fat") || (a.status === "crit" ? 0 : 1) - (b.status === "crit" ? 0 : 1));
  return { data, sums, rows, count, score, level, fatal, todo };
}
export function monthly(data) {
  return [...Array(12).keys()].map(i => {
    const s = totals(data, [i]), v = id => valueOf(KPIS.find(k => k.id === id), s);
    return { ltifr: v("ltifr"), trir: v("trir"), fat: s.n ? s.fat : null, lti: s.n ? s.lti : null, mtc: s.n ? s.mtc : null, fa: s.n ? s.fa : null };
  });
}
export const format = (v, d, lang) => v === null ? "—" : v.toLocaleString({ en: "en-GB", az: "az-Latn-AZ", ru: "ru-RU" }[lang], { minimumFractionDigits: d, maximumFractionDigits: d });
export const exampleData = () => {
  const y = (...v) => [...v, null];
  return {
    hours: y(41200, 39800, 43100, 42500, 44000, 43800, 42200, 44500, 45100, 44300, 43600), fat: y(0,0,0,0,0,0,0,0,0,0,0), lti: y(0,0,0,1,0,0,0,0,0,0,0),
    mtc: y(0,1,0,0,1,0,0,1,0,0,0), fa: y(3,2,4,2,3,1,2,3,2,1,2), days: y(0,0,0,12,0,0,0,0,0,0,0), nm: y(14,11,16,13,18,15,17,19,16,20,18),
    obs: y(120,110,135,128,140,132,138,145,150,148,142), trP: y(20,18,22,20,24,20,18,22,20,24,22), trD: y(19,18,21,20,22,20,17,22,20,23,22),
    inP: y(12,12,12,12,12,12,12,12,12,12,12), inD: y(11,12,10,12,12,11,12,12,11,12,12), acN: y(25,22,30,28,26,24,27,29,25,23,26), acC: y(20,22,26,25,24,22,25,27,23,22,24),
    drP: y(1,1,1,1,1,1,1,1,1,1,1), drD: y(1,1,1,0,1,1,1,1,1,1,1), wst: y(5200,4900,5600,5400,5800,5500,5300,5700,5900,5600,5500), rec: y(2900,2800,3300,3100,3400,3300,3200,3500,3600,3500,3400), spl: y(0,0,1,0,0,0,0,0,0,0,0),
  };
};

// Each entry: [English, Azerbaijani, Russian].
const WORDS = {
  title: ["HSE KPI Report", "HSE KPI hesabatı", "Отчёт по HSE KPI"],
  lead: ["Enter your figures, see the result and download it as Excel or Word. Free. Your data stays in this browser.", "Rəqəmləri daxil edin, nəticəni görün və Excel və ya Word kimi yükləyin. Pulsuzdur. Məlumatlar brauzerinizdə qalır.", "Введите цифры, посмотрите результат и скачайте его в Excel или Word. Бесплатно. Данные остаются в вашем браузере."],
  back: ["← All documents", "← Bütün sənədlər", "← Все документы"],
  step1: ["1. Enter data", "1. Məlumat daxil edin", "1. Введите данные"],
  step2: ["2. Result", "2. Nəticə", "2. Результат"],
  step3: ["3. Download", "3. Yükləyin", "3. Скачайте"],
  company: ["Company or project", "Şirkət və ya layihə", "Компания или проект"],
  year: ["Year", "İl", "Год"], period: ["Period", "Dövr", "Период"], whole: ["Whole year", "Bütün il", "Весь год"],
  month: ["Month", "Ay", "Месяц"],
  dataHint: ["Choose a month and fill in what you have. Hours worked are required: a month without them is not counted. A blank injury or spill field means none.", "Ayı seçin və əlinizdə olanı doldurun. İşlənmiş saatlar mütləqdir: saatsız ay hesablanmır. Boş xəsarət və ya sızma xanası «olmayıb» deməkdir.", "Выберите месяц и заполните то, что есть. Отработанные часы обязательны: месяц без них не считается. Пустое поле травм или разливов означает «не было»."],
  example: ["Fill with an example", "Nümunə ilə doldur", "Заполнить примером"],
  exampleOn: ["Example figures, not yours", "Nümunə rəqəmlər, sizin deyil", "Это пример, не ваши цифры"],
  clear: ["Clear this year", "Bu ili təmizlə", "Очистить этот год"],
  clearAsk: ["Delete all figures of this year?", "Bu ilin bütün rəqəmləri silinsin?", "Удалить все цифры за этот год?"],
  choose: ["My KPIs and targets", "KPI-lərim və hədəflər", "Мои показатели и цели"],
  chooseHint: ["Untick an indicator you do not use. Change a target to your own.", "İstifadə etmədiyiniz göstəricinin işarəsini götürün. Hədəfi özünüzünkünə dəyişin.", "Снимите галочку с ненужного показателя. Поставьте свои цели."],
  score: ["Overall HSE index", "Ümumi HSE indeksi", "Общий индекс HSE"],
  scoreSub: ["Share of indicators on target", "Hədəfdə olan göstəricilərin payı", "Доля показателей в цели"],
  noData: ["Enter hours worked and figures for at least 3 indicators.", "İşlənmiş saatları və ən azı 3 göstərici üzrə rəqəmləri daxil edin.", "Введите отработанные часы и цифры минимум по 3 показателям."],
  lvl_good: ["Good", "Yaxşı", "Хорошо"], lvl_warn: ["Needs attention", "Diqqət tələb edir", "Требует внимания"], lvl_crit: ["Critical", "Kritik", "Критично"], lvl_na: ["Not enough data", "Məlumat azdır", "Мало данных"],
  fatal: ["A fatality is recorded in this period. It needs an investigation and action by management, whatever the other figures show.", "Bu dövrdə ölüm halı qeydə alınıb. Digər rəqəmlərdən asılı olmayaraq araşdırma və rəhbərliyin tədbiri tələb olunur.", "За период есть смертельный случай. Нужны расследование и меры руководства, что бы ни показывали остальные цифры."],
  todo: ["What to do first", "İlk növbədə nə etməli", "Что сделать в первую очередь"],
  todoNone: ["All indicators with data are on target.", "Məlumatı olan bütün göstəricilər hədəfdədir.", "Все показатели с данными в цели."],
  ind: ["Indicator", "Göstərici", "Показатель"], value: ["Value", "Qiymət", "Значение"], target: ["Target", "Hədəf", "Цель"], status: ["Status", "Status", "Статус"],
  action: ["Action", "Tədbir", "Действие"], owner: ["Owner", "Məsul", "Ответственный"], due: ["Due date", "Son tarix", "Срок"], use: ["Use", "İstifadə", "Учитывать"],
  s_good: ["On target", "Hədəfdə", "В цели"], s_warn: ["Attention", "Diqqət", "Внимание"], s_crit: ["Off target", "Hədəfdən kənar", "Вне цели"], s_na: ["No data", "Məlumat yoxdur", "Нет данных"],
  chLtifr: ["LTIFR by month", "Aylar üzrə LTIFR", "LTIFR по месяцам"], chTrir: ["TRIR by month", "Aylar üzrə TRIR", "TRIR по месяцам"], chInc: ["Injuries by month", "Aylar üzrə xəsarətlər", "Травмы по месяцам"],
  table: ["KPI table", "KPI cədvəli", "Таблица KPI"],
  download: ["Download your report", "Hesabatı yükləyin", "Скачайте ваш отчёт"],
  downloadHint: ["Excel: dashboard, charts and monthly data with formulas. Word: a report for management with the actions to agree.", "Excel: dashboard, qrafiklər və düsturlu aylıq məlumatlar. Word: razılaşdırılacaq tədbirlərlə rəhbərlik üçün hesabat.", "Excel: дашборд, графики и данные по месяцам с формулами. Word: отчёт для руководства с действиями на согласование."],
  excel: ["Download Excel", "Excel yüklə", "Скачать Excel"], word: ["Download Word", "Word yüklə", "Скачать Word"],
  building: ["Preparing the file…", "Fayl hazırlanır…", "Готовлю файл…"], done: ["The file is downloaded.", "Fayl yükləndi.", "Файл скачан."],
  failed: ["The file was not made. Check your connection and try again.", "Fayl hazırlanmadı. İnterneti yoxlayıb yenidən cəhd edin.", "Файл не создан. Проверьте интернет и попробуйте ещё раз."],
  needData: ["Enter hours worked for at least one month of this period first.", "Əvvəlcə bu dövrün ən azı bir ayı üçün işlənmiş saatları daxil edin.", "Сначала введите отработанные часы хотя бы за один месяц этого периода."],
  formulas: ["Formulas: LTIFR = (lost-time injuries + fatalities) × 1,000,000 / hours; TRIR = (fatalities + lost-time + medical treatment) × 200,000 / hours; severity rate = lost days × 1,000,000 / hours.", "Düsturlar: LTIFR = (iş qabiliyyəti itkisi + ölüm) × 1 000 000 / saat; TRIR = (ölüm + iş qabiliyyəti itkisi + tibbi müalicə) × 200 000 / saat; ağırlıq əmsalı = itirilmiş günlər × 1 000 000 / saat.", "Формулы: LTIFR = (травмы с потерей трудоспособности + смертельные) × 1 000 000 / часы; TRIR = (смертельные + с потерей трудоспособности + медпомощь) × 200 000 / часы; коэффициент тяжести = потерянные дни × 1 000 000 / часы."],
  shDash: ["Dashboard", "Dashboard", "Дашборд"], shData: ["Data", "Məlumat", "Данные"],
  xlHint: ["Change the yellow cells (targets here, figures on the Data sheet): values, status and charts are recalculated.", "Sarı xanaları dəyişin (hədəflər burada, rəqəmlər «Məlumat» vərəqində): qiymətlər, status və qrafiklər yenidən hesablanır.", "Меняйте жёлтые ячейки (цели здесь, цифры на листе «Данные»): значения, статусы и графики пересчитаются."],
  monthsUsed: ["Months with data", "Məlumatlı aylar", "Месяцев с данными"],
  note: ["Targets are default values or your own. Check them against your client and company requirements.", "Hədəflər standart və ya sizin qiymətlərinizdir. Onları sifarişçi və şirkət tələbləri ilə yoxlayın.", "Цели — значения по умолчанию или ваши. Сверьте их с требованиями заказчика и компании."],
  work: ["Working time", "İş vaxtı", "Рабочее время"], injuries: ["Injuries", "Xəsarətlər", "Травматизм"], proactive: ["Proactive", "Proaktiv", "Проактивные"], training: ["Training", "Təlimlər", "Обучение"],
  inspections: ["Inspections and actions", "Yoxlamalar və tədbirlər", "Инспекции и действия"], emergency: ["Emergency drills", "Fövqəladə hal məşqləri", "Учения по ЧС"], environment: ["Environment", "Ekologiya", "Экология"],
  f_hours: ["Hours worked", "İşlənmiş adam-saat", "Отработано человеко-часов"], f_fat: ["Fatalities", "Ölüm halları", "Смертельные случаи"], f_lti: ["Lost-time injuries (LTI)", "İş qabiliyyəti itkisi (LTI)", "С потерей трудоспособности (LTI)"],
  f_mtc: ["Medical treatment / restricted work", "Tibbi müalicə / məhdud iş", "Медпомощь / ограничение работ"], f_fa: ["First aid cases", "İlk yardım halları", "Первая помощь"], f_days: ["Lost working days", "İtirilmiş iş günləri", "Потеряно рабочих дней"],
  f_nm: ["Near misses", "Near miss", "Near miss (опасные ситуации)"], f_obs: ["Safety observations", "Təhlükəsizlik müşahidələri", "Наблюдения безопасности"],
  f_trP: ["Training planned", "Təlim: plan", "Обучения: план"], f_trD: ["Training done", "Təlim: fakt", "Обучения: факт"], f_inP: ["Inspections planned", "Yoxlama: plan", "Инспекции: план"], f_inD: ["Inspections done", "Yoxlama: fakt", "Инспекции: факт"],
  f_acN: ["Corrective actions opened", "Düzəldici tədbirlər: açılıb", "Корр. действия: открыто"], f_acC: ["Corrective actions closed", "Düzəldici tədbirlər: bağlanıb", "Корр. действия: закрыто"],
  f_drP: ["Drills planned", "Məşq: plan", "Учения: план"], f_drD: ["Drills done", "Məşq: fakt", "Учения: факт"],
  f_wst: ["Total waste, kg", "Ümumi tullantı, kq", "Отходы всего, кг"], f_rec: ["Waste recycled, kg", "Təkrar emal olunan, kq", "Отходы переработано, кг"], f_spl: ["Spills / environmental incidents", "Sızmalar / ekoloji insidentlər", "Разливы / экоинциденты"],
  k_ltifr: ["LTIFR (per 1M hours)", "LTIFR (1 mln saata)", "LTIFR (на 1 млн ч)"], k_trir: ["TRIR (per 200k hours)", "TRIR (200 min saata)", "TRIR (на 200 тыс. ч)"],
  k_sr: ["Severity rate (days per 1M h)", "Ağırlıq əmsalı (1 mln saata gün)", "Коэф. тяжести (дни на 1 млн ч)"], k_fat: ["Fatalities", "Ölüm halları", "Смертельные случаи"],
  k_spl: ["Spills / environmental incidents", "Sızmalar / ekoloji insidentlər", "Разливы / экоинциденты"], k_nm: ["Near misses per 200k hours", "Near miss (200 min saata)", "Near miss на 200 тыс. ч"],
  k_obs: ["Observations per 200k hours", "Müşahidələr (200 min saata)", "Наблюдения на 200 тыс. ч"], k_tr: ["Training completion, %", "Təlimlərin icrası, %", "Выполнение обучений, %"],
  k_ins: ["Inspection completion, %", "Yoxlamaların icrası, %", "Выполнение инспекций, %"], k_ac: ["Corrective action closure, %", "Tədbirlərin bağlanması, %", "Закрытие корр. действий, %"],
  k_dr: ["Drill completion, %", "Məşqlərin icrası, %", "Выполнение учений, %"], k_rec: ["Waste recycled, %", "Tullantıların təkrar emalı, %", "Переработка отходов, %"],
  a_ltifr: ["Investigate each lost-time injury to its root cause and check that the actions work.", "Hər iş qabiliyyəti itkisi halını kök səbəbədək araşdırın və tədbirlərin işlədiyini yoxlayın.", "Расследуйте каждый случай с потерей трудоспособности до коренной причины и проверьте, что меры работают."],
  a_trir: ["Review the recordable cases together, find the repeating tasks and hazards, and strengthen their controls.", "Qeydə alınan halları birlikdə təhlil edin, təkrarlanan iş və təhlükələri tapın, nəzarət tədbirlərini gücləndirin.", "Разберите регистрируемые случаи вместе, найдите повторяющиеся работы и опасности и усильте меры контроля."],
  a_sr: ["Look at the injuries that cost the most days; add a return-to-work plan and remove the hazard at source.", "Ən çox gün itkisinə səbəb olan xəsarətlərə baxın; işə qayıdış planı hazırlayın və təhlükəni mənbəyində aradan qaldırın.", "Разберите травмы с наибольшими потерями дней; сделайте план возвращения к работе и устраните опасность в источнике."],
  a_fat: ["Stop the related work, investigate with senior management and confirm the critical controls before restarting.", "Əlaqəli işi dayandırın, yuxarı rəhbərliklə araşdırın və işi bərpa etməzdən əvvəl kritik nəzarət tədbirlərini təsdiqləyin.", "Остановите связанные работы, расследуйте с участием высшего руководства и подтвердите критические меры до возобновления."],
  a_spl: ["Investigate each spill, check containment and spill kits, and brief the crews.", "Hər sızmanı araşdırın, saxlama vasitələrini və sızma dəstlərini yoxlayın, briqadaları təlimatlandırın.", "Расследуйте каждый разлив, проверьте поддоны и спилл-киты, проведите инструктаж бригад."],
  a_nm: ["Make reporting easy and blame-free, and show the crews what was fixed after their reports.", "Məlumat verməyi asan və ittihamsız edin, briqadalara onların xəbərindən sonra nəyin düzəldildiyini göstərin.", "Сделайте сообщения простыми и без наказаний, покажите бригадам, что исправлено по их сообщениям."],
  a_obs: ["Set a weekly observation target for each supervisor and review the observations at the meeting.", "Hər rəhbər üçün həftəlik müşahidə hədəfi qoyun və onları iclasda nəzərdən keçirin.", "Задайте каждому супервайзеру недельную норму наблюдений и разбирайте их на совещании."],
  a_tr: ["List the people who missed training and book dates; do not give them the related work until trained.", "Təlimi buraxanların siyahısını tərtib edib tarix təyin edin; təlim keçənədək onlara əlaqəli iş verməyin.", "Составьте список пропустивших обучение и назначьте даты; до обучения не допускайте их к этим работам."],
  a_ins: ["Put the missed inspections into next month's plan with a named inspector for each.", "Buraxılan yoxlamaları hər birinə müfəttiş təyin etməklə gələn ayın planına salın.", "Перенесите пропущенные инспекции в план следующего месяца с ответственным по каждой."],
  a_ac: ["Review open actions every week; give each an owner and a date and escalate the overdue ones.", "Açıq tədbirləri hər həftə nəzərdən keçirin; hər birinə məsul və tarix təyin edin, gecikənləri yuxarıya qaldırın.", "Разбирайте открытые действия каждую неделю; у каждого — ответственный и срок, просроченные поднимайте выше."],
  a_dr: ["Fix dates for the missed drills and record what to improve after each one.", "Buraxılan məşqlərə tarix təyin edin və hər birindən sonra nəyin yaxşılaşdırılacağını qeyd edin.", "Назначьте даты пропущенных учений и после каждого записывайте, что улучшить."],
  a_rec: ["Check segregation at the point of waste and agree recycling routes with the waste contractor.", "Tullantının yarandığı yerdə çeşidləməni yoxlayın və podratçı ilə təkrar emal yollarını razılaşdırın.", "Проверьте раздельный сбор на месте образования отходов и согласуйте переработку с подрядчиком."],
};
const MONTHS = [["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"], ["Yan","Fev","Mar","Apr","May","İyn","İyl","Avq","Sen","Okt","Noy","Dek"], ["Янв","Фев","Мар","Апр","Май","Июн","Июл","Авг","Сен","Окт","Ноя","Дек"]];
export function words(lang) {
  const i = Math.max(0, LANGS.indexOf(lang));
  return { t: key => WORDS[key]?.[i] ?? key, months: MONTHS[i], lang: LANGS[i] };
}
export const WORD_KEYS = Object.keys(WORDS);
export const wordsOf = key => WORDS[key];
export const periodName = (w, state) => `${state.period === "year" ? w.t("whole") : state.period.toUpperCase()} ${state.year}`;
export const fileBase = state => `HSE-KPI-${state.year}${state.period === "year" ? "" : "-" + state.period.toUpperCase()}${state.company.trim() ? "-" + state.company.trim().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "").slice(0, 40) : ""}`;
