
// Weekly LinkedIn text for the owner (/talent/admin/): vacancies posted in the last 14 days (job sites date postings late; 7 days left almost nothing, 02.01.2027), taken from the
// public "For Candidates" page. Nothing is sent or published; the owner copies the text.
(function () {
  "use strict";
  var SITE = "https://qhseexpert.com";
  var W = {
    en: { head: "Latest HSE and quality vacancies", more: "All vacancies and free CV registration: ", tags: "#HSE #QHSE #QAQC #Jobs", none: "No new vacancies in the last 14 days." },
    az: { head: "Ən yeni SƏTƏM və keyfiyyət vakansiyaları", more: "Bütün vakansiyalar və pulsuz CV qeydiyyatı: ", tags: "#SƏTƏM #HSE #Vakansiya #İş", none: "Son 14 gündə yeni vakansiya yoxdur." },
    ru: { head: "Свежие вакансии HSE и качества", more: "Все вакансии и бесплатная регистрация CV: ", tags: "#HSE #охранатруда #QAQC #вакансии", none: "За последние 14 дней новых вакансий нет." },
  };
  var NEAR = ["azerbaijan", "kazakhstan", "uzbekistan", "turkmenistan", "united arab emirates", "uae", "saudi arabia", "qatar", "oman", "kuwait"];

  // jobs: [{title, company, place, date: "YYYY-MM-DD"}]; today: "YYYY-MM-DD"
  function text(jobs, lang, today) {
    var w = W[lang] || W.en, now = Date.parse(today);
    var fresh = jobs.filter(function (j) { var age = (now - Date.parse(j.date)) / 864e5; return age >= 0 && age <= 14; });
    var rank = function (j) { var i = NEAR.indexOf(j.place.split(",").pop().trim().toLowerCase()); return i < 0 ? NEAR.length : i; };
    fresh.sort(function (a, b) { return rank(a) - rank(b) || b.date.localeCompare(a.date); });
    if (!fresh.length) return w.none;
    var taken = {};
    var picked = fresh.filter(function (j) { var c = j.place.split(",").pop().trim(); taken[c] = (taken[c] || 0) + 1; return taken[c] <= 3; }).slice(0, 10);
    var lines = picked.map(function (j) { return "• " + j.title + " — " + j.company + ", " + j.place; });
    return [w.head, ""].concat(lines, ["", w.more + SITE + (lang === "en" ? "" : "/" + lang) + "/talent/candidates/", "", w.tags]).join("\n");
  }
  function read(doc) {
    return [].map.call(doc.querySelectorAll("#vacancies article.job2"), function (el) {
      var t = function (s) { return ((el.querySelector(s) || {}).textContent || "").trim(); };
      return { title: ((el.querySelector("h3") || {}).firstChild || {}).textContent || "", company: t(".jco b"), place: t(".jco span"), date: t(".jd") };
    });
  }
  window.linkedinPost = { text: text, read: read };

  var box = document.getElementById("li-post");
  if (!box) return;
  var area = box.querySelector("textarea"), lang = box.querySelector("select"), copy = box.querySelector("button");
  function show() {
    area.value = "…";
    var path = (lang.value === "en" ? "" : "/" + lang.value) + "/talent/candidates/";
    fetch(path, { cache: "no-store" }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }).then(function (html) {
      area.value = text(read(new DOMParser().parseFromString(html, "text/html")), lang.value, new Date().toISOString().slice(0, 10));
    }).catch(function () { area.value = "Не удалось прочитать страницу вакансий. Обновите кабинет."; });
  }
  lang.addEventListener("change", show);
  copy.addEventListener("click", function () {
    area.select();
    (navigator.clipboard ? navigator.clipboard.writeText(area.value) : Promise.reject()).catch(function () { document.execCommand("copy"); });
    copy.textContent = "Скопировано";
    setTimeout(function () { copy.textContent = "Скопировать"; }, 2000);
  });
  show();
})();
