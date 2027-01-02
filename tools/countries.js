
// Country pages: /talent/candidates/<country>/ ("HSE jobs in ..."). They are part of "For Candidates" and are
// rebuilt from its list on every build, so they never show a vacancy the main list does not have.
// The list of countries is fixed: an address that Google knows must not vanish when a week has no vacancies.
const COUNTRIES = [
  { slug: "azerbaijan", key: "Azerbaijan", en: ["Azerbaijan", "in Azerbaijan"], az: ["Azərbaycan", "Azərbaycanda"], ru: ["Азербайджан", "в Азербайджане"] },
  { slug: "united-arab-emirates", key: "United Arab Emirates", en: ["UAE", "in the UAE"], az: ["BƏƏ", "BƏƏ-də"], ru: ["ОАЭ", "в ОАЭ"] },
  { slug: "saudi-arabia", key: "Saudi Arabia", en: ["Saudi Arabia", "in Saudi Arabia"], az: ["Səudiyyə Ərəbistanı", "Səudiyyə Ərəbistanında"], ru: ["Саудовская Аравия", "в Саудовской Аравии"] },
  { slug: "qatar", key: "Qatar", en: ["Qatar", "in Qatar"], az: ["Qətər", "Qətərdə"], ru: ["Катар", "в Катаре"] },
  { slug: "kazakhstan", key: "Kazakhstan", en: ["Kazakhstan", "in Kazakhstan"], az: ["Qazaxıstan", "Qazaxıstanda"], ru: ["Казахстан", "в Казахстане"] },
  { slug: "kuwait", key: "Kuwait", en: ["Kuwait", "in Kuwait"], az: ["Küveyt", "Küveytdə"], ru: ["Кувейт", "в Кувейте"] },
  { slug: "oman", key: "Oman", en: ["Oman", "in Oman"], az: ["Oman", "Omanda"], ru: ["Оман", "в Омане"] },
  { slug: "united-kingdom", key: "United Kingdom", en: ["United Kingdom", "in the UK"], az: ["Böyük Britaniya", "Böyük Britaniyada"], ru: ["Великобритания", "в Великобритании"] },
];
const ALIAS = { "uae": "United Arab Emirates", "u.a.e.": "United Arab Emirates", "ksa": "Saudi Arabia", "uk": "United Kingdom", "u.k.": "United Kingdom" };
const T = {
  en: { h: p => "HSE jobs " + p, title: p => "HSE Jobs " + p + " | QHSE Expert", desc: p => "Open HSE, QHSE, QA/QC and environmental vacancies " + p + ". Apply on the employer's site or register your CV free.",
    lead: "Health and safety, quality and environment vacancies, updated from the main list.", cv: "Register your CV", all: "All vacancies", by: "Vacancies by country", none: "No open vacancies here at the moment. Register your CV and we write to you when a role matches." },
  az: { h: p => p + " SƏTƏM vakansiyaları", title: p => p + " SƏTƏM vakansiyaları | QHSE Expert", desc: p => p + " açıq SƏTƏM, QHSE, QA/QC və ekologiya vakansiyaları. İşəgötürənin saytında müraciət edin və ya CV-nizi pulsuz qeydiyyata alın.",
    lead: "Əməyin təhlükəsizliyi, keyfiyyət və ekologiya üzrə vakansiyalar, əsas siyahıdan yenilənir.", cv: "CV-nizi qeydiyyata alın", all: "Bütün vakansiyalar", by: "Ölkələr üzrə vakansiyalar", none: "Hazırda burada açıq vakansiya yoxdur. CV-nizi qeydiyyata alın, uyğun vəzifə olanda sizə yazacağıq." },
  ru: { h: p => "Вакансии HSE " + p, title: p => "Вакансии HSE " + p + " | QHSE Expert", desc: p => "Открытые вакансии HSE, QHSE, QA/QC и экологии " + p + ". Откликайтесь на сайте работодателя или бесплатно зарегистрируйте CV.",
    lead: "Вакансии по охране труда, качеству и экологии, обновляются из общего списка.", cv: "Зарегистрировать CV", all: "Все вакансии", by: "Вакансии по странам", none: "Сейчас здесь нет открытых вакансий. Зарегистрируйте CV, и мы напишем, когда появится подходящая." },
};
const pre = lang => lang === "en" ? "" : "/" + lang;
const base = lang => pre(lang) + "/talent/candidates/";

function countryOf(card) {
  const where = (/<p class="jco">[\s\S]*?<span>([^<]*)<\/span>/.exec(card) || [])[1] || "";
  const name = where.split(",").pop().trim();
  return ALIAS[name.toLowerCase()] || name;
}
const cardsOf = html => html.match(/<article class="job2">[\s\S]*?<\/article>/g) || [];

function links(lang, current) {
  return '<p class="jcountries"><b>' + T[lang].by + ":</b> " + COUNTRIES.map(c => c.slug === current ? "<span>" + c[lang][0] + "</span>" : '<a href="' + base(lang) + c.slug + '/">' + c[lang][0] + "</a>").join(" · ") + "</p>";
}

// One country page, built on the candidates page (same head, menu and footer).
function countryPage(candidates, lang, country) {
  const t = T[lang], place = country[lang][1], url = base(lang) + country.slug + "/";
  const attr = s => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  const a = candidates.indexOf("<main>"), z = candidates.indexOf("</main>");
  if (a < 0 || z < a) throw new Error("the candidates page has no <main>");
  const title = t.title(place), desc = t.desc(place);
  const head = candidates.slice(0, a)
    .replace(/<title>[\s\S]*?<\/title>/, () => "<title>" + attr(title) + "</title>")
    .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*"/g, (m, k) => k + attr(desc) + '"')
    .replace(/(<meta property="og:title" content=")[^"]*"/, (m, k) => k + attr(title) + '"')
    // canonical, hreflang, og:url and the language switcher point at this country, not at the main page
    // (only these tags: the menu link "For Candidates" has the same address and must keep it)
    .replace(/<link rel="(?:canonical|alternate)"[^>]*>|<meta property="og:url"[^>]*>|<a href="[^"]*" hreflang="[^"]*"[^>]*>/g,
      tag => tag.replace(/(\/talent\/candidates\/)"/, "$1" + country.slug + '/"'));
  const list = candidates.slice(candidates.indexOf("<!--vacancies-->"), candidates.indexOf("<!--/vacancies-->"));
  const cards = cardsOf(list).filter(c => countryOf(c) === country.key);
  const style = (/<style>\.btn3d[\s\S]*?<\/style>/.exec(list) || [""])[0];
  const note = (/<p class="meta">(?![\s\S]*<p class="meta">)[\s\S]*?<\/p>/.exec(list) || [""])[0];
  const m = list.indexOf('<div id="jbModal"');
  const modal = m < 0 ? "" : list.slice(m, list.indexOf("</script>", m) + "</script>".length);
  const body = '<main>\n<div class="hero"><div class="wrap"><h1>' + t.h(place) + "</h1><p>" + t.lead + '</p><a class="btn" href="' + base(lang) + '#register">' + t.cv + '</a><a class="btn ghost" href="' + base(lang) + '#vacancies">' + t.all + "</a></div></div>\n" +
    '<div class="wrap"><section>' + (cards.length ? style + '<!--vacancies--><div class="jl">' + cards.join("") + "</div><!--/vacancies-->" + note + modal : "<p>" + t.none + "</p>") + links(lang, country.slug) + "</section></div>\n";
  // the footer and counters stay, the CV form script has no form here
  const tail = candidates.slice(z).replace(/<script>(?:(?!<\/script>)[\s\S])*?talent-apply(?:(?!<\/script>)[\s\S])*?<\/script>/g, "");
  return head + body + tail;
}

// Used by build-pages.js after vacancies.move(). io = { read(path) -> text or "", write(path, text) }
function countries(io) {
  for (const lang of ["en", "az", "ru"]) {
    const dir = base(lang).slice(1), main = io.read(dir + "index.html");
    // links to the country pages sit right under the heading of the list
    const row = "<!--countries-->" + links(lang) + "<!--/countries-->";
    const withRow = main.replace(/<!--countries-->[\s\S]*?<!--\/countries-->/, "").replace(/(<section id="vacancies"><h2>[^<]*<\/h2>)/, (m, h) => h + row);
    if (withRow.indexOf(row) < 0) throw new Error("no vacancies section for the country links");
    io.write(dir + "index.html", withRow);
    for (const c of COUNTRIES) io.write(dir + c.slug + "/index.html", countryPage(withRow, lang, c));
  }
}
const countryUrls = [];
for (const lang of ["en", "ru", "az"]) for (const c of COUNTRIES) countryUrls.push(base(lang) + c.slug + "/");
if (typeof module !== "undefined") module.exports = { countries, countryPage, countryOf, cardsOf, countryUrls, COUNTRIES };
else globalThis.countryPages = { countries, countryPage, countryOf, cardsOf, countryUrls, COUNTRIES };
