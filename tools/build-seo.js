// SEO builder: static AZ/RU homepages (/az/, /ru/) prerendered from index.html, hreflang on the homepage,
// and keyword landing pages from tools/seo-pages.js. Called from build-pages.js; returns sitemap URLs.
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), SITE = "https://qhseexpert.com";
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const HOME_META = {
  en: { t: "ISO Templates, HSE Training & Consulting | QHSE Expert", d: "AI generator for risk assessments, method statements, toolbox talks, document control, ISO audits and incident reports. HSE and quality documents online." },
  az: { t: "ISO şablonları, SƏTƏM təlimi və konsaltinq | QHSE Expert", d: "Risk qiymətləndirməsi, iş metodu, toolbox talk, sənəd nəzarəti, ISO audit və hadisə hesabatı üçün AI generator. SƏTƏM və keyfiyyət sənədləri onlayn." },
  ru: { t: "Шаблоны ISO, обучение HSE и консалтинг | QHSE Expert", d: "ИИ-генератор оценки рисков, методов работ, инструктажей, управления документами, аудитов ISO и отчётов о происшествиях. Документы HSE и качества онлайн." },
};
const LP = { en: "/", az: "/az/", ru: "/ru/", tr: "/" };
const hre = (rel, ls = ["en", "az", "ru"]) => ls.map(l => `<link rel="alternate" hreflang="${l}" href="${SITE}${l === "en" ? "" : "/" + l}${rel}">`).join("") + `<link rel="alternate" hreflang="x-default" href="${SITE}${rel}">`;

function homes() {
  const p = path.join(ROOT, "index.html");
  let src = fs.readFileSync(p, "utf8");
  // language buttons navigate between the static language URLs
  src = src.replace(/document\.querySelectorAll\("\.lang button"\)\.forEach\(b => b\.addEventListener\("click", \(\) => \{ lang = b\.dataset\.l; try \{ localStorage\.setItem\("vh-lang", lang\); \} catch \(e\) \{\} render\(\); \}\)\);/,
    'document.querySelectorAll(".lang button").forEach(b => b.addEventListener("click", () => { try { localStorage.setItem("vh-lang", b.dataset.l); } catch (e) {} location.href = ({en:"/",az:"/az/",ru:"/ru/"})[b.dataset.l] + (location.hash || ""); }));');
  // the root URL is the English page for search engines
  src = src.replace(/let lang = "en";\ntry \{ const s = localStorage\.getItem\("vh-lang"\); if \(s && UI\[s\]\) lang = s; \} catch \(e\) \{\}/, 'let lang = "en";');
  src = src.replace(/<link rel="alternate" hreflang="[^"]+" href="[^"]+">/g, "");
  src = src.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(HOME_META.en.t)}</title>`)
           .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(HOME_META.en.d)}">`)
           .replace('<link rel="canonical" href="https://qhseexpert.com/">', '<link rel="canonical" href="https://qhseexpert.com/">' + hre("/"));
  fs.writeFileSync(p, src);
  const dataSource = fs.readFileSync(path.join(ROOT, "assets", "home.js"), "utf8");
  const m = dataSource.match(/const UI = (\{[\s\S]*?\n\});/);
  const UI = Function("return " + m[1])();
  for (const lang of ["az", "ru"]) {
    let out = src.replace('<html lang="en"', `<html lang="${lang}"`).replace('let lang = "en";', `let lang = "${lang}";`)
      .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(HOME_META[lang].t)}</title>`)
      .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(HOME_META[lang].d)}">`)
      .replace(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${esc(HOME_META[lang].t)}">`)
      .replace(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${esc(HOME_META[lang].d)}">`)
      .replace(/<meta property="og:locale" content="[^"]*">/, `<meta property="og:locale" content="${lang === "az" ? "az_AZ" : "ru_RU"}">`)
      .replace('<meta property="og:url" content="https://qhseexpert.com/">', `<meta property="og:url" content="${SITE}/${lang}/">`)
      .replace('<link rel="canonical" href="https://qhseexpert.com/">', `<link rel="canonical" href="${SITE}/${lang}/">`);
    // prerender translated static texts so they are in the HTML source
    // Use the matching localized data bundle; AZ/RU course and kit labels stay reviewed.
    out = out.replace('src="/assets/home.js"', `src="/assets/home-${lang}.js"`);
    out = out.replace(/(<([a-z0-9]+)\b[^>]*\bdata-i="(\w+)"[^>]*>)([^<]*)(<\/\2>)/g, (all, open, tag, k, txt, close) => UI[lang] && UI[lang][k] ? open + esc(UI[lang][k]) + close : all);
    // Texts with a link inside (the privacy note) are markup: without this the English one stayed on AZ/RU pages.
    out = out.replace(/(<([a-z0-9]+)\b[^>]*\bdata-i="(\w+)"[^>]*>)([\s\S]*?)(<\/\2>)/g, (all, open, tag, k, inner, close) => UI[lang] && UI[lang][k] && UI[lang][k].includes("<") ? open + UI[lang][k] + close : all);
    const FL = { az:['/az/iso-9001-documents/', 'ISO 9001 sənədləri', '/az/iso-45001-documents/', 'ISO 45001 SƏTƏM sənədləri', '/az/services/', 'Bakıda SƏTƏM məsləhətçi'], ru: ['/ru/iso-9001-documents/', 'Документы ISO 9001', '/ru/iso-45001-documents/', 'Документы по охране труда ISO 45001', '/ru/services/', 'Консультант по охране труда в Баку'] }[lang];
    out = out.replace(/<a href="\/iso-9001-documents\/">[^<]*<\/a><a href="\/iso-45001-documents\/">[^<]*<\/a>/, `<a href="${FL[0]}">${FL[1]}</a><a href="${FL[2]}">${FL[3]}</a><a href="${FL[4]}">${FL[5]}</a>`);
    // Preserve reviewed AZ/RU static fallback copy across future builds.
    // The language homepages contain six <!--pre--> blocks outside the data-i dictionary;
    // copying the reviewed localized blocks prevents a rebuild from restoring English text.
    const priorPath = path.join(ROOT, lang, "index.html");
    if (fs.existsSync(priorPath)) {
      const prior = fs.readFileSync(priorPath, "utf8");
      const priorBlocks = [...prior.matchAll(/<!--pre-->([\s\S]*?)<!--\/pre-->/g)].map(m => m[1]);
      let blockIndex = 0;
      out = out.replace(/<!--pre-->[\s\S]*?<!--\/pre-->/g, match => {
        const localized = priorBlocks[blockIndex++];
        return localized === undefined ? match : `<!--pre-->${localized}<!--/pre-->`;
      });
    }
    fs.mkdirSync(path.join(ROOT, lang), { recursive: true });
    fs.writeFileSync(path.join(ROOT, lang, "index.html"), out);
  }
  return ["en", "az", "ru"].map(l => ({ loc: SITE + LP[l] }));
}

function landing() {
  const { PAGES, WA } = require("./seo-pages.js");
  const urls = [];
  for (const pg of PAGES) {
    const all = pg.langs || ["en", "az", "ru"], langs = pg.onlyLangs || all;
    for (const lang of langs) {
      const c = pg[lang], rel = `/${pg.slug}/`, url = SITE + (lang === "en" ? "" : "/" + lang) + rel;
      const ld = [{ "@context": "https://schema.org", "@type": "Service", name: c.h1, description: c.desc, url, provider: { "@type": "ProfessionalService", name: "QHSE Expert", url: SITE + "/" }, ...(pg.buy ? { offers: { "@type": "Offer", price: pg.price.replace("$", ""), priceCurrency: "USD", availability: "https://schema.org/InStock", url: pg.buy } } : { provider: { "@type": "ProfessionalService", name: "QHSE Expert", url: SITE + "/" }, areaServed: "Azerbaijan" }) },
        { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: c.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }];
      const html = `<!DOCTYPE html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(c.title)}</title><meta name="description" content="${esc(c.desc)}"><link rel="canonical" href="${url}">${hre(rel, all)}
<meta property="og:title" content="${esc(c.title)}"><meta property="og:description" content="${esc(c.desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${SITE}/thumb.png"><meta property="og:type" content="website"><meta property="og:site_name" content="QHSE Expert"><meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Unbounded:wght@500;600;700&family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/portal.css?v=5"><script data-goatcounter="https://qhseexpert.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script><script defer src="/assets/track.js"></script><script src="/assets/visits.js"></script><script type="application/ld+json">${JSON.stringify(ld)}</script></head>
<body>
<div class="top"><div class="w"><b>QHSE Expert</b><a href="${LP[lang]}">${esc(c.home)}</a><a href="${LP[lang]}#kits" class="hide-s">ISO kits</a><a href="/portal/">Client portal</a><a href="${LP[lang]}#contact" class="hide-s">Contact</a><span style="margin-left:auto">${all.filter(l => !pg.onlyLangs || pg.onlyLangs.includes(l) || l === "en").map(l => `<a href="${l === "en" ? "" : "/" + l}${rel}"${l === lang ? ' style="font-weight:800"' : ""}>${l.toUpperCase()}</a>`).join(" ")}</span></div></div>
<main><p class="meta" style="font-size:14px"><a href="${LP[lang]}">${esc(c.home)}</a> › ${esc(c.h1)}</p><span class="kick">${esc(c.kick)}</span><h1>${esc(c.h1)}</h1><p class="lead">${esc(c.lead)}</p>
<p>${pg.buy ? `<a class="btn dark" href="${pg.buy}" target="_blank" rel="noopener">${esc(c.buy)}</a>` : ""}<a class="btn" href="${WA}${encodeURIComponent("QHSE Expert: " + c.h1)}">${esc(c.wa)}</a></p>${c.note ? `<p class="meta">${esc(c.note)}</p>` : ""}
${c.body || c.secs.map(([h, t]) => `<h2>${esc(h)}</h2><p>${esc(t)}</p>`).join("\n")}
${pg.buy ? `<p><a class="btn dark" href="${pg.buy}" target="_blank" rel="noopener">${esc(c.buy)}</a></p>` : ""}
<h2>FAQ</h2>${c.faq.map(([q, a]) => `<div class="card" style="margin:10px 0"><h3>${esc(q)}</h3><p>${esc(a)}</p></div>`).join("")}
<ul>${c.rel.map(([h, t]) => `<li><a href="${h}">${esc(t)}</a></li>`).join("")}</ul>
<div class="cta"><p>QHSE Expert · Baku, Azerbaijan · info@qhseexpert.com</p><a class="btn" href="${LP[lang]}#contact">${({ en: "Contact us", az: "Əlaqə", ru: "Связаться", tr: "İletişim" })[lang]}</a></div></main>
<footer>© QHSE Expert · <a href="${LP[lang]}">qhseexpert.com</a> · info@qhseexpert.com</footer>
</body></html>
`;
      const dir = path.join(ROOT, ...(lang === "en" ? [] : [lang]), pg.slug);
      fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, "index.html"), html);
      urls.push({ loc: url });
    }
  }
  // existing English consultancy page: add hreflang to its new AZ/RU versions
  const cp = path.join(ROOT, "hse-consultancy-baku", "index.html");
  if (fs.existsSync(cp)) { let t = fs.readFileSync(cp, "utf8"); if (!t.includes('hreflang="az"')) { t = t.replace('<link rel="canonical" href="https://qhseexpert.com/hse-consultancy-baku/">', '<link rel="canonical" href="https://qhseexpert.com/hse-consultancy-baku/">' + hre("/services/")); fs.writeFileSync(cp, t); } }
  return urls;
}

module.exports = () => homes().concat(landing());
if (require.main === module) console.log(module.exports().length, "SEO urls");
