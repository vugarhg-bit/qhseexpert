// "For Candidates": filters, 20 vacancies at a time, "send your CV" and a matching career pack for each.
// Reads the cards that tools/vacancies.js put on the page; no data of its own.
(function () {
  "use strict";
  var box = document.getElementById("vacancies"), search = document.getElementById("jobq");
  if (!box || !search) return;
  var lang = document.documentElement.lang === "az" || document.documentElement.lang === "ru" ? document.documentElement.lang : "en";
  var W = {
    en: { country: "All countries", field: "All fields", date: "Any date", d3: "Last 3 days", d7: "Last 7 days", more: "Show more", found: "Vacancies found: ", none: "Nothing found. Change the filters.",
      cv: "Send us your CV", also: "Send us your CV too, and we match it to employer requests",
      pack: { manager: "HSE Manager Interview Pack", engineer: "HSE Engineer Interview Pack", supervisor: "HSE Supervisor Interview Pack", officer: "HSE Officer Interview Pack", qaqc: "How to Build a Career in QA/QC", qms: "How to Build a Career in QMS", kit: "HSE and Quality Job Search Kit" } },
    az: { country: "Bütün ölkələr", field: "Bütün sahələr", date: "İstənilən tarix", d3: "Son 3 gün", d7: "Son 7 gün", more: "Daha çox göstər", found: "Tapılan vakansiya: ", none: "Heç nə tapılmadı. Filtrləri dəyişin.",
      cv: "CV-nizi göndərin", also: "CV-nizi bizə də göndərin, onu işəgötürən sorğuları ilə tutuşduraq" },
    ru: { country: "Все страны", field: "Все направления", date: "Любая дата", d3: "За 3 дня", d7: "За 7 дней", more: "Показать ещё", found: "Найдено вакансий: ", none: "Ничего не найдено. Измените фильтры.",
      cv: "Отправьте нам CV", also: "Отправьте CV и нам: мы сопоставим его с запросами работодателей" },
  }[lang];
  var PACK = (lang === "en" ? W.pack : { manager: "HSE Manager Interview Pack", engineer: "HSE Engineer Interview Pack", supervisor: "HSE Supervisor Interview Pack", officer: "HSE Officer Interview Pack", qaqc: "How to Build a Career in QA/QC", qms: "How to Build a Career in QMS", kit: "HSE and Quality Job Search Kit" });
  var CAREER = (lang === "en" ? "" : "/" + lang) + "/career/";
  var STEP = 20, limit = STEP;
  // Postings spell the same country differently (found 02.01.2027: "UAE" and "United Arab Emirates" as two filters).
  var ALIAS = { "uae": "United Arab Emirates", "u.a.e.": "United Arab Emirates", "ksa": "Saudi Arabia", "uk": "United Kingdom", "u.k.": "United Kingdom", "usa": "United States", "us": "United States" };
  function country_(name) { name = name.trim(); return ALIAS[name.toLowerCase()] || name; }

  // Which paid pack fits the job title.
  function packFor(title) {
    var t = title.toLowerCase();
    if (/qa\s*\/?\s*qc|inspector|welding|ndt/.test(t)) return PACK.qaqc;
    if (/qms|quality/.test(t) && !/hse|safety|qhse|hsse/.test(t)) return PACK.qms;
    if (!/hse|safety|ehs|she\b|qhse|hsse/.test(t)) return PACK.kit;
    if (/manager|head|director|lead/.test(t)) return PACK.manager;
    if (/engineer/.test(t)) return PACK.engineer;
    if (/supervisor|foreman/.test(t)) return PACK.supervisor;
    if (/officer|advisor|adviser|specialist|coordinator/.test(t)) return PACK.officer;
    return PACK.kit;
  }

  var cards = [].map.call(box.querySelectorAll("article.job2"), function (el) {
    var where = (el.querySelector(".jco span") || {}).textContent || "", tag = el.querySelector(".jt span");
    return { el: el, text: el.textContent.toLowerCase(), country: country_(where.split(",").pop()), field: tag ? tag.textContent.trim() : "",
      date: Date.parse(((el.querySelector(".jd") || {}).textContent || "").trim()) || 0,
      title: el.querySelector("h3").textContent };
  });
  var newest = cards.reduce(function (a, c) { return Math.max(a, c.date); }, 0);

  function toCv(title) {
    var form = document.getElementById("fc"), target = document.getElementById("register");
    if (form && form.elements.job_title && title) form.elements.job_title.value = title.slice(0, 160);
    if (target) target.scrollIntoView();
  }

  cards.forEach(function (c) {
    var row = document.createElement("p");
    row.className = "jx";
    var cv = document.createElement("a");
    cv.href = "#register"; cv.className = "jxcv"; cv.textContent = W.cv;
    cv.addEventListener("click", function (e) { e.preventDefault(); toCv(c.title); });
    var pack = document.createElement("a");
    pack.href = CAREER; pack.className = "jxpack"; pack.textContent = packFor(c.title);
    row.appendChild(cv); row.appendChild(pack);
    c.el.querySelector(".jmain").appendChild(row);
  });

  // The same offer in the "you are leaving" window.
  var go = document.getElementById("jbmGo"), modal = document.getElementById("jbModal");
  if (go && modal) {
    var offer = document.createElement("a");
    offer.href = "#register"; offer.className = "jxcv jxm"; offer.textContent = W.also;
    go.parentNode.appendChild(offer);
    var current = "";
    box.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest(".jbapply");
      if (b) current = b.getAttribute("data-t") || "";
    });
    offer.addEventListener("click", function (e) { e.preventDefault(); modal.hidden = true; document.body.style.overflow = ""; toCv(current); });
  }

  function select(all, values) {
    var s = document.createElement("select");
    s.setAttribute("aria-label", all);
    s.add(new Option(all, ""));
    values.forEach(function (v) { s.add(new Option(v[1], v[0])); });
    return s;
  }
  function counted(key) {
    var n = {};
    cards.forEach(function (c) { if (c[key]) n[c[key]] = (n[c[key]] || 0) + 1; });
    return Object.keys(n).sort().map(function (k) { return [k, k + " (" + n[k] + ")"]; });
  }
  var bar = document.createElement("div"); bar.className = "jf";
  var country = select(W.country, counted("country")), field = select(W.field, counted("field")), date = select(W.date, [["3", W.d3], ["7", W.d7]]);
  bar.appendChild(country); bar.appendChild(field); bar.appendChild(date);
  search.parentNode.insertBefore(bar, search.nextSibling);
  var count = document.createElement("p"); count.className = "meta jcount"; count.setAttribute("role", "status");
  bar.parentNode.insertBefore(count, bar.nextSibling);
  var more = document.createElement("button"); more.type = "button"; more.className = "btn3d jmore"; more.textContent = W.more;
  var lists = box.querySelectorAll(".jl");
  if (lists.length) lists[lists.length - 1].parentNode.insertBefore(more, lists[lists.length - 1].nextSibling);

  function show() {
    var q = search.value.trim().toLowerCase(), since = date.value ? newest - (date.value - 1) * 864e5 : 0, found = 0;
    cards.forEach(function (c) {
      var on = c.text.indexOf(q) >= 0 && (!country.value || c.country === country.value) && (!field.value || c.field === field.value) && c.date >= since;
      if (on) found++;
      c.el.style.display = on && found <= limit ? "" : "none";
    });
    [].forEach.call(lists, function (l) {
      var any = [].some.call(l.querySelectorAll("article.job2"), function (a) { return a.style.display !== "none"; });
      l.style.display = any ? "" : "none";
      if (l.previousElementSibling && l.previousElementSibling.tagName === "H2") l.previousElementSibling.style.display = any ? "" : "none";
    });
    count.textContent = found ? W.found + found : W.none;
    more.style.display = found > limit ? "" : "none";
  }
  [search, country, field, date].forEach(function (x) {
    x.addEventListener(x === search ? "input" : "change", function () { limit = STEP; show(); });
  });
  more.addEventListener("click", function () { limit += STEP; show(); });
  var style = document.createElement("style");
  style.textContent = ".jf{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}.jf select{font:600 14px Manrope,sans-serif;padding:10px 12px;border:1px solid var(--line);border-radius:12px;background:#fff;flex:1 1 180px;min-width:0}" +
    ".jx{display:flex;flex-wrap:wrap;gap:6px 16px;margin:2px 0 0;font-size:14px;font-weight:700}.jx .jxpack{font-weight:500;color:var(--mute)}.jxm{display:block;margin-top:12px;text-align:center;font-weight:700}.jmore{display:flex;margin:0 auto 12px}";
  document.head.appendChild(style);
  show();
})();
