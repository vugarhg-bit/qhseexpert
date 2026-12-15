// Builds static, crawlable SEO pages from the data arrays in index.html.
// Run: node tools/build-pages.js   (from the repo root). Re-run after every content change.
const fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = path.resolve(__dirname, ".."), SITE = "https://qhseexpert.com";
const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const COURSES = (() => { try { return Object.fromEntries(JSON.parse(fs.readFileSync(path.join(ROOT, "training", "courses.json"), "utf8")).map(c => [c.slug, c.title])); } catch (e) { return {}; } })();
const block = html.slice(html.indexOf("/* ===== CONTENT"), html.indexOf("/* ===== END CONTENT"));
const ctx = {}; vm.createContext(ctx);
vm.runInContext(block + "\n;this.D={UI,SERVICES,KITS,UPDATES,EPISODES,ARTICLES,DOCS,JOBS:typeof JOBS!==\"undefined\"?JOBS:[],JOBS_L:typeof JOBS_L!==\"undefined\"?JOBS_L:{},JOBS_UPDATED:typeof JOBS_UPDATED!==\"undefined\"?JOBS_UPDATED:\"\"};", ctx);
const { UI, SERVICES, KITS, UPDATES, EPISODES, ARTICLES, DOCS, JOBS, JOBS_L, JOBS_UPDATED } = ctx.D;
const LANGS = ["en", "az", "ru"], PFX = { en: "", az: "/az", ru: "/ru" };
const WA = "https://wa.me/994506287731";
const PL = (() => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, "polar-links.json"), "utf8")); } catch (e) { return {}; } })();
const BUY5 = { en: "Buy full file · $5 · pay by card", az: "Tam faylı al · $5 · kartla ödə", ru: "Купить полный файл · $5 · оплата картой" };
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const slug = s => String(s).toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/ı/g, "i").replace(/ə/g, "e").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70);
const tr = (o, l) => (o && typeof o === "object") ? (o[l] || o.en || "") : (o || "");
const T = {
  en: { home: "Home", docs: "Document library", news: "HSE news", guides: "Guides", kits: "Template kits", services: "Services", contact: "Contact", order: "Order on WhatsApp", sample: "Download free sample (PDF)", pages: "pages", lesson: "Lesson for your site", source: "Source", read: "Read", more: "More documents", allNews: "All HSE news", allGuides: "All guides", cta: "Need this for your company? QHSE Expert prepares audit-ready HSE, QMS and QAQC systems.", ctaBtn: "Request a proposal", min: "min read", by: "By Vugar Hasanov, ISO 9001 & ISO 45001 Lead Auditor", docT: (d) => `${d.title} template (${d.std})`, newsT: "HSE news and lessons learned", guidesT: "Practical HSE, QMS and QAQC guides", docsT: "HSE, QMS and QAQC document templates", kitT: k => `${k.name} documentation template kit`, video: "Watch video", moreNews: "More HSE news and lessons", useful: "Put the lesson into practice", train: "Online HSE courses with certificate", allCrs: "All free HSE courses with certificate", crs: c => `Free online course: ${c} (exam and certificate)` },
  az: { home: "Ana səhifə", docs: "Sənəd kitabxanası", news: "SƏTƏM xəbərləri", guides: "Bələdçilər", kits: "Şablon dəstləri", services: "Xidmətlər", contact: "Əlaqə", order: "WhatsApp ilə sifariş", sample: "Pulsuz nümunəni yükləyin (PDF)", pages: "səhifə", lesson: "Obyektiniz üçün dərs", source: "Mənbə", read: "Oxu", more: "Digər sənədlər", allNews: "Bütün SƏTƏM xəbərləri", allGuides: "Bütün bələdçilər", cta: "Bu sizin şirkət üçün lazımdır? QHSE Expert auditə hazır SƏTƏM, QMS və QAQC sistemləri hazırlayır.", ctaBtn: "Təklif istəyin", min: "dəq oxu", by: "Müəllif: Vüqar Həsənov, ISO 9001 və ISO 45001 Baş Auditoru", docT: (d) => `${d.title} şablonu (${d.std})`, newsT: "SƏTƏM xəbərləri və dərslər", guidesT: "SƏTƏM, QMS və QAQC üzrə praktik bələdçilər", docsT: "SƏTƏM, QMS və QAQC sənəd şablonları", kitT: k => `${k.name} sənəd şablonları dəsti`, video: "Videoya baxın", moreNews: "Digər SƏTƏM xəbərləri və dərslər", useful: "Dərsi praktikada tətbiq edin", train: "Sertifikatlı onlayn SƏTƏM kursları", allCrs: "Bütün pulsuz sertifikatlı SƏTƏM kursları", crs: c => `Pulsuz onlayn kurs: ${c} (imtahan və sertifikat)` },
  ru: { home: "Главная", docs: "Библиотека документов", news: "Новости HSE", guides: "Руководства", kits: "Комплекты шаблонов", services: "Услуги", contact: "Контакты", order: "Заказать в WhatsApp", sample: "Скачать бесплатный образец (PDF)", pages: "стр.", lesson: "Урок для вашего объекта", source: "Источник", read: "Читать", more: "Другие документы", allNews: "Все новости HSE", allGuides: "Все руководства", cta: "Нужно для вашей компании? QHSE Expert готовит системы HSE, QMS и QAQC, готовые к аудиту.", ctaBtn: "Запросить предложение", min: "мин чтения", by: "Автор: Вугар Гасанов, ведущий аудитор ISO 9001 и ISO 45001", docT: (d) => `Шаблон: ${d.title} (${d.std})`, newsT: "Новости HSE и извлечённые уроки", guidesT: "Практические руководства по HSE, QMS и QAQC", docsT: "Шаблоны документов HSE, QMS и QAQC", kitT: k => `Комплект шаблонов документации ${k.name}`, video: "Смотреть видео", moreNews: "Другие новости и уроки HSE", useful: "Примените урок на практике", train: "Онлайн-курсы HSE с сертификатом", allCrs: "Все бесплатные курсы HSE с сертификатом", crs: c => `Бесплатный онлайн-курс: ${c} (экзамен и сертификат)` }
};
const urls = [];
const CSS = `:root{--navy:#0E2F56;--deep:#081B33;--grn:#22B38F;--ink:#0f1b2a;--mute:#4a5868;--line:#dfe5ec;--soft:#f3f6f9}*{box-sizing:border-box}body{margin:0;font:17px/1.65 Inter,system-ui,sans-serif;color:var(--ink);background:#fff}a{color:var(--navy)}header{background:var(--deep);color:#fff;padding:12px max(5vw,16px)}header .w{display:flex;gap:18px;align-items:center;flex-wrap:wrap;max-width:1100px;margin:auto}header a{color:#fff;text-decoration:none;font-size:15px}header b{font:800 19px Archivo,Inter,sans-serif;margin-right:auto}main{max-width:820px;margin:auto;padding:36px 20px 60px}h1{font:800 clamp(28px,4vw,40px)/1.15 Archivo,Inter,sans-serif;margin:0 0 14px;color:var(--deep)}h2{font:700 24px Archivo,Inter,sans-serif;margin:34px 0 10px}.meta{color:var(--mute);font-size:14px;margin-bottom:20px}.tag{display:inline-block;background:var(--grn);color:#fff;font-size:12px;font-weight:700;padding:2px 8px;border-radius:4px;margin-right:8px}.lesson{border-left:4px solid var(--grn);background:var(--soft);padding:12px 16px;border-radius:0 8px 8px 0;margin:18px 0}.btn{display:inline-block;background:var(--grn);color:#fff;text-decoration:none;font-weight:700;padding:12px 20px;border-radius:8px;margin:6px 8px 6px 0}.btn.n{background:var(--navy)}.cta{background:var(--deep);color:#fff;border-radius:14px;padding:24px;margin-top:40px}.cta p{margin:0 0 10px}ul.l{padding-left:20px}ul.l li{margin:6px 0}.v{position:relative;aspect-ratio:16/9;margin:18px 0;border-radius:12px;overflow:hidden;background:#000}.v iframe{position:absolute;inset:0;width:100%;height:100%;border:0}.langs a{margin-left:10px;font-size:14px}footer{text-align:center;color:var(--mute);font-size:14px;padding:30px 20px;border-top:1px solid var(--line)}`;
const THEME = `/*THEME2027*/\n:root{--g:#0B0C0E;--o:#FF5B1F;--o2:#FF8A57;--paper:#F3F1EC}\nbody,body.app{font-family:Manrope,system-ui,sans-serif;background:var(--paper)}\nheader,header.top{background:var(--g)!important;padding-block:14px}\nheader b,header.top b{font:600 19px Unbounded,Manrope,sans-serif!important;letter-spacing:-.02em}\nheader b::before,header.top b::before{content:"";display:inline-block;width:12px;height:12px;border-radius:50%;background:var(--o);margin-right:10px;box-shadow:0 0 0 4px rgba(255,91,31,.2)}\nh1:not(.canvas h1),.box h2,.result{font-family:Unbounded,Manrope,sans-serif!important;font-weight:600!important;letter-spacing:-.025em;color:var(--g)!important}\na{color:var(--g);text-decoration-color:var(--o);text-underline-offset:3px}\nheader a,header.top a{color:#C9CCD2!important}header a:hover{color:#fff!important}\n.btn,button#go,.controls button.g,.pill{background:var(--o)!important;color:var(--g)!important;border-radius:999px!important}\n.btn.n,.controls button,.tabs button[aria-pressed=true]{background:var(--g)!important;color:#fff!important;border-color:var(--g)!important;border-radius:999px}\n.controls button.g{color:var(--g)!important}\n.tabs button,.toc button{border-radius:999px}\n#prog{background:var(--o)!important}\n.timer,.cta{background:var(--g)!important}\n.tag{background:var(--o)!important;color:var(--g)!important;border-radius:999px!important}\n.lesson{border-left-color:var(--o)!important;background:#fff!important}\n.box,.player{border-radius:22px!important;box-shadow:0 10px 40px rgba(11,12,14,.07)!important}\n.cert{border-color:var(--g)!important;outline-color:var(--o)!important}\n.cert .k{color:var(--o)!important}.cert h2,.cert .name{color:var(--g)!important;font-family:Unbounded,Manrope,sans-serif!important;font-weight:600!important}\ninput{border-radius:12px!important}\nmain h2{font-family:Unbounded,Manrope,sans-serif!important;font-weight:600!important;letter-spacing:-.02em}\n\n@media(max-width:700px){footer a,main li>a,.l a,nav.meta a{display:inline-block;padding:9px 0;min-height:40px;line-height:22px}header .w a{padding:10px 4px;display:inline-block}.langs a{padding:10px 8px}}`;
// Clip text for meta tags at a sentence or word boundary instead of mid-word.
function clip(s, n) {
  s = String(s || "").replace(/\s+/g, " ").trim();
  if (s.length <= n) return s;
  const cut = s.slice(0, n);
  const end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "), cut.lastIndexOf("? "));
  if (end > n * 0.6) return cut.slice(0, end + 1);
  const sp = cut.lastIndexOf(" ");
  return (sp > n * 0.6 ? cut.slice(0, sp) : cut.slice(0, n - 1)).replace(/[\s,;:–—-]+$/, "") + "…";
}
function fitTitle(t) {
  const full = t + " | QHSE Expert";
  return full.length <= 60 ? full : clip(t, 60).replace(/…$/, "") + (t.length > 60 ? "…" : "");
}
function page({ lang, rel, title, desc, body, alt, ld, crumbs, noindex, hl, lastmod, image }) {
  const p = PFX[lang], t = T[lang];
  const url = SITE + p + rel;
  if (!noindex) urls.push({ loc: url, alt, lastmod });
  const hre = (noindex || hl === false) ? "" : (hl || LANGS).map(l => `<link rel="alternate" hreflang="${l}" href="${SITE + PFX[l] + rel}">`).join("") + `<link rel="alternate" hreflang="x-default" href="${SITE + rel}">`;
  const bc = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c[0], item: SITE + (c[1] === "/" || c[1].startsWith("/#") ? c[1] : p + c[1]) })) };
  const out = `<!DOCTYPE html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(fitTitle(title))}</title><meta name="description" content="${esc(clip(desc, 155))}"><link rel="canonical" href="${url}">${noindex ? '<meta name="robots" content="noindex,follow">' : ""}${hre}<meta property="og:type" content="article"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(clip(desc, 200))}"><meta property="og:url" content="${url}"><meta property="og:image" content="${image || SITE + "/thumb.png"}"><meta name="twitter:card" content="summary_large_image"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Unbounded:wght@500;600;700&family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet"><style>${CSS}${THEME}</style><script data-goatcounter="https://qhseexpert.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script><script src="/assets/visits.js"></script><script type="application/ld+json">${JSON.stringify([bc].concat(ld || []))}</script></head><body><header><div class="w"><b>QHSE Expert</b><a href="/">${t.home}</a><a href="${p}/documents/">${t.docs}</a><a href="${p}/news/">${t.news}</a><a href="${p}/guides/">${t.guides}</a><a href="/#contact">${t.contact}</a><span class="langs">${LANGS.filter(l => l !== lang && (!hl || hl.includes(l))).map(l => `<a href="${PFX[l] + rel}">${l.toUpperCase()}</a>`).join("")}</span></div></header><main><nav class="meta">${crumbs.map(c => `<a href="${c[1] === "/" || c[1].startsWith("/#") ? c[1] : p + c[1]}">${esc(c[0])}</a>`).join(" › ")}</nav>${body}<div class="cta"><p>${t.cta}</p><a class="btn" href="${WA}">${t.ctaBtn}</a><a class="btn n" href="/#kits">${t.kits}</a></div></main><footer>© QHSE Expert · <a href="/">qhseexpert.com</a> · WhatsApp +994 50 628 77 31 · info@qhseexpert.com · <a href="/privacy/">Privacy</a> · <a href="/terms/">Terms</a></footer></body></html>`;
  const dir = path.join(ROOT, (p + rel).replace(/^\//, ""));
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), out);
}
const ORG = { "@type": "ProfessionalService", name: "QHSE Expert", url: SITE, telephone: "+994506287731", email: "info@qhseexpert.com", areaServed: "Worldwide", address: { "@type": "PostalAddress", addressLocality: "Baku", addressCountry: "AZ" } };
// clean generated dirs
for (const l of LANGS) for (const d of ["documents", "news", "guides", "kits", "jobs"]) fs.rmSync(path.join(ROOT, (PFX[l] + "/" + d).replace(/^\//, "")), { recursive: true, force: true });
for (const lang of LANGS) {
  const t = T[lang], p = PFX[lang], home = [t.home, "/"];
  // documents
  const docLinks = DOCS.map(d => `<li><a href="${p}/documents/${slug(d.code)}/">${esc(d.code)} · ${esc(d.title)}</a> — ${esc(d.std)}</li>`).join("");
  page({ lang, rel: "/documents/", title: t.docsT, desc: DOCS.map(d => d.title).slice(0, 8).join(", "), crumbs: [home, [t.docs, "/documents/"]], body: `<h1>${t.docsT}</h1><p>${esc(tr(UI[lang] && UI[lang].dP, lang))}</p><ul class="l">${docLinks}</ul>` });
  const G = require("./doc-guidance.js");
  let DC = {}; try { DC = JSON.parse(fs.readFileSync(path.join(ROOT, "tools", "doc-contents.json"), "utf8")); } catch (e) {}
  for (const d of DOCS) {
    const rel = `/documents/${slug(d.code)}/`, title = t.docT(d), desc = tr(d.d, lang);
    const gh = G.H[lang] || G.H.en, c = DC[d.code] || {}, list = (c.toc && c.toc.length >= 3) ? c.toc : (c.items || []);
    const inside = list.length >= 3 ? `<h2>${gh.inside}</h2><ul class="l">${list.map(x => `<li>${esc(x)}</li>`).join("")}</ul><p class="meta">${gh.more}</p>` : "";
    const cat = G.CAT[d.cat], typ = G.TYPE[d.type];
    const guide = (cat ? `<h2>${gh.who}</h2><p>${esc(cat[lang] || cat.en)}</p>` : "") + (typ ? `<h2>${gh.how}</h2><p>${esc(typ[lang] || typ.en)}</p>` : "");
    const sameCat = DOCS.filter(x => x.cat === d.cat), ci = sameCat.indexOf(d);
    const rel2 = [1, 2, 3, 4, 5].map(k => sameCat[(ci + k) % sameCat.length]).filter(x => x !== d).map(x => `<li><a href="${p}/documents/${slug(x.code)}/">${esc(x.title)}</a></li>`).join("");
    // AZ/RU document pages keep English titles and boilerplate text -> near-duplicates of the EN page.
    // Keep them for visitors but out of the index and sitemap so Google judges the site on the EN pages.
    page({ lang, rel, title, desc: `${desc} ${d.pages} ${t.pages}.`, crumbs: [home, [t.docs, "/documents/"], [d.code, rel]], noindex: lang !== "en", hl: false,
      ld: [{ "@context": "https://schema.org", "@type": "DigitalDocument", name: d.title + " template", description: desc, genre: d.cat, publisher: { "@type": "Organization", name: "QHSE Expert", url: SITE + "/" } }],
      body: `<h1>${esc(title)}</h1><p class="meta"><span class="tag">${esc(d.cat)}</span>${esc(d.code)} · ${esc(d.std)} · ${d.pages} ${t.pages}</p><p>${esc(desc)}</p><p><a class="btn" href="/${esc(d.file)}">${t.sample}</a>${PL[d.code] ? `<a class="btn" href="${PL[d.code]}" target="_blank" rel="noopener">${BUY5[lang]}</a>` : ""}<a class="btn n" href="${WA}?text=${encodeURIComponent("QHSE Expert: " + d.code + " " + d.title)}">${t.order}</a></p>${PL[d.code] ? `<p class="meta">Instant download of the editable Word/Excel file after payment.</p>` : ""}${inside}${guide}<h2>${t.more}</h2><ul class="l">${rel2}</ul>` });
  }
  // news
  const items = UPDATES.slice().sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  const nslug = n => slug(n.t.en) || n.date;
  page({ lang, rel: "/news/", title: t.newsT, desc: items.slice(0, 5).map(n => tr(n.t, lang)).join(" · "), crumbs: [home, [t.news, "/news/"]],
    body: `<h1>${t.newsT}</h1><ul class="l">${items.map(n => `<li><a href="${p}/news/${nslug(n)}/">${esc(tr(n.t, lang))}</a> <span class="meta">${esc(n.date)}</span></li>`).join("")}</ul>` });
  for (const n of items) {
    const rel = `/news/${nslug(n)}/`, title = tr(n.t, lang), desc = tr(n.d, lang);
    const vid = n.yt && /^[\w-]{11}$/.test(n.yt) ? `<div class="v"><iframe loading="lazy" src="https://www.youtube-nocookie.com/embed/${n.yt}" title="${t.video}" allowfullscreen></iframe></div>` : "";
    const img = n.yt && /^[\w-]{11}$/.test(n.yt) ? `https://i.ytimg.com/vi/${n.yt}/hqdefault.jpg` : SITE + "/thumb.png";
    page({ lang, rel, title, desc, image: img, lastmod: /^\d{4}-\d{2}-\d{2}$/.test(n.date || "") ? n.date : undefined, crumbs: [home, [t.news, "/news/"], [title.slice(0, 40), rel]],
      ld: [{ "@context": "https://schema.org", "@type": "NewsArticle", headline: title.slice(0, 110), datePublished: n.date, author: { "@type": "Person", name: "Vugar Hasanov" }, publisher: { "@type": "Organization", name: "QHSE Expert", logo: { "@type": "ImageObject", url: SITE + "/thumb.png" } }, image: img, mainEntityOfPage: SITE + PFX[lang] + rel, inLanguage: lang, description: desc }],
      body: `<h1>${esc(title)}</h1><p class="meta">${esc(n.date)}${n.year ? " · " + esc(n.year) : ""}${n.place ? " · " + esc(tr(n.place, lang)) : ""} · ${t.by}</p>${vid}<p>${esc(desc)}</p>${n.lesson ? `<div class="lesson"><b>${t.lesson}:</b> ${esc(tr(n.lesson, lang))}</div>` : ""}${n.src ? `<p>${t.source}: <a href="${esc(n.src)}" rel="nofollow noopener">${esc(new URL(n.src).hostname)}</a></p>` : ""}<h2>${t.moreNews}</h2><ul class="l">${items.filter(x => x !== n).slice(0, 4).map(x => `<li><a href="${p}/news/${nslug(x)}/">${esc(tr(x.t, lang))}</a></li>`).join("")}</ul><p><a href="${p}/news/">${t.allNews} →</a></p><h2>${t.useful}</h2><ul class="l">${n.course && COURSES[n.course] ? `<li><b><a href="/training/${n.course}/">${esc(t.crs(COURSES[n.course]))}</a></b></li>` : ""}<li><a href="${p}/free-hse-courses/">${t.allCrs}</a></li>${KITS.map(k => `<li><a href="${p}/kits/${slug(k.name)}/">${esc(t.kitT(k))}</a></li>`).join("")}<li><a href="${p}/guides/">${t.guidesT}</a></li><li><a href="/#training">${t.train}</a></li></ul>` });
  }
  // guides
  page({ lang, rel: "/guides/", title: t.guidesT, desc: ARTICLES.filter(a => a.body[lang]).map(a => tr(a.t, lang)).join(" · "), crumbs: [home, [t.guides, "/guides/"]],
    body: `<h1>${t.guidesT}</h1><ul class="l">${ARTICLES.filter(a => a.body[lang]).map(a => `<li><a href="${p}/guides/${slug(a.t.en)}/">${esc(tr(a.t, lang))}</a></li>`).join("")}</ul>` });
  for (const a of ARTICLES) {
    if (!a.body[lang]) continue;
    const rel = `/guides/${slug(a.t.en)}/`, title = tr(a.t, lang), paras = (a.body[lang] || a.body.en);
    page({ lang, rel, title, desc: paras.join(" "), hl: Object.keys(a.body), crumbs: [home, [t.guides, "/guides/"], [title.slice(0, 40), rel]],
      ld: [{ "@context": "https://schema.org", "@type": "Article", headline: title.slice(0, 110), datePublished: a.date, author: { "@type": "Person", name: "Vugar Hasanov", jobTitle: "ISO 9001 and ISO 45001 Lead Auditor" }, publisher: { "@type": "Organization", name: "QHSE Expert" }, image: SITE + "/thumb.png" }],
      body: `<h1>${esc(title)}</h1><p class="meta">${esc(a.date)} · ${a.min} ${t.min} · ${t.by}</p>${paras.map(x => `<p>${esc(x)}</p>`).join("")}<h2>${t.useful}</h2><ul class="l"><li><b><a href="${p}/free-hse-courses/">${t.allCrs}</a></b></li>${KITS.map(k => `<li><a href="${p}/kits/${slug(k.name)}/">${esc(t.kitT(k))}</a></li>`).join("")}<li><a href="${p}/documents/">${t.docsT}</a></li><li><a href="${p}/news/">${t.newsT}</a></li></ul><p><a href="${p}/guides/">${t.allGuides} →</a></p>` });
  }
  // jobs (owned by the jobs agent): listing page only, links to original postings, no JobPosting markup
  if (JOBS.length) {
    const JT = { en: { t: "HSE Jobs in Azerbaijan: HSE, QHSE, QA/QC", h: "HSE Jobs", d: n => `${n} open HSE, QHSE, QA/QC and environmental vacancies in Azerbaijan, the Caspian, the Gulf, Europe and Central Asia, updated several times a day.`, apply: "Apply on the original site", upd: "Updated", emp: "Employers: need HSE or QA/QC staff? QHSE Expert helps with HSE recruitment.", disc: "Vacancies are published by third parties. QHSE Expert is not the employer; never pay any fee to apply." },
      az: { t: "SƏTƏM vakansiyaları: SƏTƏM, QA/QC və ekologiya üzrə iş elanları", h: "SƏTƏM vakansiyaları", d: n => `Azərbaycan, Xəzər regionu, Körfəz, Avropa və Mərkəzi Asiyada ${n} açıq SƏTƏM, QA/QC və ekologiya vakansiyası, gündə bir neçə dəfə yenilənir.`, apply: "Orijinal saytda müraciət edin", upd: "Yenilənib", emp: "İşəgötürənlər: SƏTƏM və ya QA/QC mütəxəssisi lazımdır? QHSE Expert kadr seçimində kömək edir.", disc: "Vakansiyalar üçüncü tərəflər tərəfindən dərc olunur. QHSE Expert işəgötürən deyil; müraciət üçün heç vaxt ödəniş etməyin." },
      ru: { t: "Вакансии HSE: охрана труда, QHSE, QA/QC и экология", h: "Вакансии HSE", d: n => `${n} открытых вакансий HSE, QHSE, QA/QC и экологов в Азербайджане, на Каспии, в странах Залива, Европе и Центральной Азии. Обновляется несколько раз в день.`, apply: "Откликнуться на сайте", upd: "Обновлено", emp: "Работодателям: нужны специалисты HSE или QA/QC? QHSE Expert поможет с подбором.", disc: "Вакансии размещены третьими сторонами. QHSE Expert не является работодателем; никогда не платите за отклик." } }[lang];
    const lab = (k, v) => lang === "en" ? v : (((JOBS_L[k] || {})[v] || {})[lang] || v);
    const js = JOBS.slice().sort((a, b) => (b.posted || "0").localeCompare(a.posted || "0"));
    const regs = [...new Set(js.map(j => j.region))];
    const body = `<h1>${JT.h}</h1><p class="meta">${JT.upd}: ${esc(JOBS_UPDATED)} (Baku)</p><p>${esc(JT.d(js.length))}</p>` + regs.map(r => `<h2>${esc(lab("region", r))}</h2><ul class="l">` + js.filter(j => j.region === r).map(j => `<li><b>${esc(j.title)}</b> — ${esc(j.company)}, ${esc(j.location)}${j.country && j.country !== j.location ? ", " + esc(j.country) : ""} · ${esc(lab("type", j.type))}${j.posted ? " · " + esc(j.posted) : ""}<br>${esc(tr(j.summary, lang))} <a href="${esc(j.url)}" rel="nofollow noopener" target="_blank">${JT.apply} ↗</a></li>`).join("") + `</ul>`).join("") + `<p>${JT.emp} <a href="/#contact">${t.contact}</a></p><p class="meta">${JT.disc}</p>`;
    page({ lang, rel: "/jobs/", title: JT.t, desc: JT.d(js.length), crumbs: [home, [JT.h, "/jobs/"]], body });
  }
  // kits
  for (const k of KITS) {
    const rel = `/kits/${slug(k.name)}/`, title = t.kitT(k), li = (k.items[lang] || k.items.en), kp = typeof k.price === "string" ? k.price : (k.price[lang] || k.price.en), num = kp.replace(/[^0-9.]/g, "");
    page({ lang, rel, title, desc: li.join("; "), crumbs: [home, [t.kits, "/#kits"], [k.name, rel]],
      ld: [{ "@context": "https://schema.org", "@type": "Service", name: title, description: li.join("; "), provider: { "@type": "ProfessionalService", name: "QHSE Expert", url: SITE + "/" }, ...(num ? { offers: { "@type": "Offer", price: num, priceCurrency: "USD", availability: "https://schema.org/InStock", url: SITE + p + rel } } : {}) }],
      body: `<h1>${esc(title)}</h1><p class="meta"><span class="tag">${esc(kp)}</span>${t.by}</p><ul class="l">${li.map(x => `<li>${esc(x)}</li>`).join("")}</ul><p><a class="btn" href="${WA}?text=${encodeURIComponent("QHSE Expert: " + k.name + " kit")}">${t.order}</a><a class="btn n" href="${p}/documents/">${t.docs}</a></p>` });
  }
}
// sitemap
const today = new Date().toISOString().slice(0, 10);
const seo = require("./build-seo.js")();
const catalog = require("./catalog-pages.js")(DOCS);
const all = [...seo, ...catalog, { loc: SITE + "/inspection/" }].concat((() => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, "local", "urls.json"), "utf8")).map(loc => ({ loc })); } catch (e) { return []; } })()).concat(urls).concat((() => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, "training", "courses.json"), "utf8")).filter(c => fs.existsSync(path.join(ROOT, "training", c.slug, "index.html"))).map(c => ({ loc: SITE + "/training/" + c.slug + "/" })); } catch (e) { return []; } })());
fs.writeFileSync(path.join(ROOT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` + all.map(u => `<url><loc>${u.loc}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ""}</url>`).join("\n") + `\n</urlset>\n`);
fs.writeFileSync(path.join(ROOT, "urls.txt"), all.map(u => u.loc).join("\n") + "\n");
console.log("pages:", urls.length);
