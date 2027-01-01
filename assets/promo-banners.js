/* Home page promo banners: training (#trainbanner) and jobs (#jobsbanner), animated, with a running line (EN / AZ / RU). */
(function () {
  var root = document.getElementById("trainbanner"), jobsRoot = document.getElementById("jobsbanner");
  if (!root || !jobsRoot) return;

  var T = {
    en: {
      kick: "Online HSE & quality training", h1: "Learn free.", h2: "Get certified.",
      p: "{n} self-study courses with a final exam. Register a numbered certificate that employers can check online for $20.",
      c1: "Course — free", c2: "Exam — free", c3: "Certificate — $20",
      cta: "Choose a course", ver: "Verify a certificate", cert: "Certificate", of: "of completion", sample: "Sample", line: "Courses"
    },
    az: {
      kick: "SƏTƏM və keyfiyyət üzrə onlayn təlim", h1: "Pulsuz öyrənin.", h2: "Sertifikat alın.",
      p: "Yekun imtahanlı {n} kurs. İşəgötürənin onlayn yoxlaya bildiyi nömrəli sertifikatın qeydiyyatı $20.",
      c1: "Kurs — pulsuz", c2: "İmtahan — pulsuz", c3: "Sertifikat — $20",
      cta: "Kurs seçin", ver: "Sertifikatı yoxlayın", cert: "Sertifikat", of: "kursu bitirmə haqqında", sample: "Nümunə", line: "Kurslar"
    },
    ru: {
      kick: "Онлайн-обучение HSE и качеству", h1: "Учитесь бесплатно.", h2: "Получите сертификат.",
      p: "Курсы с итоговым экзаменом: {n}. Регистрация номерного сертификата, который работодатель проверит онлайн, — $20.",
      c1: "Курс — бесплатно", c2: "Экзамен — бесплатно", c3: "Сертификат — $20",
      cta: "Выбрать курс", ver: "Проверить сертификат", cert: "Сертификат", of: "о прохождении курса", sample: "Образец", line: "Курсы"
    }
  };
  var PRO = /^QE-IA[PES]-/; // professional-level courses are priced differently

  var css = ".tb-sec{position:relative;overflow:hidden;background:#0B0C0E;color:#fff;isolation:isolate}" +
    ".tb-sec *{box-sizing:border-box}" +
    ".tb-glow{position:absolute;z-index:-1;border-radius:50%;filter:blur(70px);opacity:.5;animation:tb-drift 12s ease-in-out infinite alternate}" +
    ".tb-g1{width:440px;height:440px;background:#FF5B1F;right:-80px;top:-180px}" +
    ".tb-g2{width:360px;height:360px;background:#1f5fa8;left:-120px;bottom:-160px;animation-delay:-6s}" +
    "@keyframes tb-drift{to{transform:translate(-70px,50px) scale(1.2)}}" +
    ".tb-in{max-width:1230px;margin:0 auto;padding:54px 24px 46px;display:grid;grid-template-columns:1.25fr 1fr;gap:36px;align-items:center}" +
    ".tb-kick{display:inline-flex;align-items:center;gap:9px;margin:0;color:#FF8A57;font-weight:700;font-size:13px;letter-spacing:.14em;text-transform:uppercase}" +
    ".tb-kick i{width:9px;height:9px;border-radius:50%;background:#FF5B1F;animation:tb-pulse 1.8s infinite}" +
    "@keyframes tb-pulse{0%{box-shadow:0 0 0 0 rgba(255,91,31,.8)}100%{box-shadow:0 0 0 14px rgba(255,91,31,0)}}" +
    ".tb-sec h2{margin:16px 0 14px;font-size:clamp(34px,5vw,60px);line-height:1.04;color:#fff;letter-spacing:-.02em}" +
    ".tb-h2{display:block;background:linear-gradient(90deg,#FF5B1F,#F5A623,#FF8A57,#FF5B1F);background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:tb-shine 6s linear infinite}" +
    "@keyframes tb-shine{to{background-position:-300% 0}}" +
    ".tb-p{margin:0;max-width:34em;color:#c9d1de;font-size:18px;line-height:1.55}" +
    ".tb-chips{display:flex;flex-wrap:wrap;gap:10px;margin:22px 0;padding:0;list-style:none}" +
    ".tb-chips li{margin:0;padding:8px 14px;border-radius:99px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.06);font-weight:600;font-size:14px;animation:tb-chip 6s ease-in-out infinite}" +
    ".tb-chips li:nth-child(2){animation-delay:2s}.tb-chips li:nth-child(3){animation-delay:4s}" +
    "@keyframes tb-chip{0%,30%,100%{border-color:rgba(255,255,255,.18);transform:none}12%{border-color:var(--tbc,#FF5B1F);transform:translateY(-4px)}}" +
    ".tb-act{display:flex;flex-wrap:wrap;gap:14px;align-items:center}" +
    ".tb-sec .tb-cta{position:relative;overflow:hidden;display:inline-block;padding:16px 30px;border-radius:99px;background:#FF5B1F;color:#0B0C0E;font-weight:800;font-size:17px;text-decoration:none;box-shadow:0 6px 0 #B53C0E,0 14px 34px rgba(255,91,31,.4)}" +
    ".tb-cta:after{content:'';position:absolute;top:0;bottom:0;width:46px;left:-70px;transform:skewX(-20deg);background:rgba(255,255,255,.55);animation:tb-sweep 3.4s ease-in-out infinite}" +
    "@keyframes tb-sweep{55%,100%{left:120%}}" +
    ".tb-sec .tb-ver{color:#fff;font-weight:600;padding:10px 4px}" +
    ".tb-stage{position:relative;justify-self:center;width:100%;max-width:400px;perspective:900px}" +
    ".tb-cert{position:relative;aspect-ratio:1.414;border-radius:16px;background:#fff;color:#0E2F56;padding:8%;text-align:center;box-shadow:0 34px 60px rgba(0,0,0,.55);animation:tb-float 7s ease-in-out infinite}" +
    ".tb-cert:before{content:'';position:absolute;inset:10px;border:2px solid #FF5B1F;border-radius:10px}" +
    "@keyframes tb-float{0%,100%{transform:rotateY(-11deg) rotateX(5deg) translateY(0)}50%{transform:rotateY(8deg) rotateX(-2deg) translateY(-14px)}}" +
    ".tb-cert b{display:block;font-size:clamp(20px,2.4vw,28px);text-transform:uppercase;letter-spacing:.08em;margin-top:4%}" +
    ".tb-cert small{display:block;color:#5B5D63;font-size:13px}" +
    ".tb-lines{display:block;margin:9% auto 0;width:72%}.tb-lines i{display:block;height:7px;border-radius:7px;background:#e4e8ef;margin:9px auto;transform-origin:left;animation:tb-write 7s ease-out infinite}" +
    ".tb-lines i:nth-child(2){width:78%;animation-delay:.35s}.tb-lines i:nth-child(3){width:52%;animation-delay:.7s}" +
    "@keyframes tb-write{0%{transform:scaleX(0)}18%,100%{transform:scaleX(1)}}" +
    ".tb-seal{position:absolute;right:8%;bottom:10%;width:64px;height:64px;border-radius:50%;background:#FF5B1F;display:grid;place-items:center;box-shadow:0 0 0 6px rgba(255,91,31,.2);animation:tb-stamp 7s cubic-bezier(.2,1.5,.4,1) infinite}" +
    "@keyframes tb-stamp{0%,18%{transform:scale(2.4) rotate(-40deg);opacity:0}28%,100%{transform:scale(1) rotate(0);opacity:1}}" +
    ".tb-tag{position:absolute;left:9%;bottom:10%;font-size:11px;color:#5B5D63;border:1px dashed #b9bec8;border-radius:6px;padding:3px 8px}" +
    ".tb-run{display:flex;align-items:stretch;background:#FF5B1F;color:#0B0C0E;overflow:hidden}" +
    ".tb-label{flex:none;display:flex;align-items:center;padding:0 20px;background:#fff;font-weight:800;font-size:13px;text-transform:uppercase;letter-spacing:.08em;position:relative;z-index:1}" +
    ".tb-view{flex:1;min-width:0;overflow:hidden}" +
    ".tb-track{display:flex;width:max-content;animation:tb-run linear infinite}" +
    ".tb-run:hover .tb-track,.tb-run:focus-within .tb-track{animation-play-state:paused}" +
    "@keyframes tb-run{to{transform:translateX(-50%)}}" +
    ".tb-sec .tb-track a{white-space:nowrap;color:#0B0C0E;text-decoration:none;font-weight:700;font-size:16px;padding:15px 0}" +
    ".tb-track a:after{content:'◆';font-size:9px;margin:0 22px;vertical-align:middle;opacity:.55}" +
    ".tb-sec .tb-track a:hover{text-decoration:underline}" +
    "@media (max-width:820px){.tb-in{grid-template-columns:1fr;padding:38px 18px 34px;gap:30px}.tb-stage{max-width:300px}.tb-label{display:none}.tb-sec .tb-cta{width:100%;text-align:center}.tb-p{font-size:16px}}" +
    "@media (prefers-reduced-motion:reduce){.tb-sec *,.tb-sec *:after{animation:none!important}.tb-cta:after{display:none}.tb-view{overflow-x:auto}.tb-copy2{display:none}}";

  css += ".tb-g3{width:420px;height:420px;background:#22B38F;left:-100px;top:-200px}.tb-g4{width:380px;height:380px;background:#1f5fa8;right:-100px;bottom:-180px;animation-delay:-6s}" +
    "#jobsbanner{background:#081B33;--tbc:#22B38F}#jobsbanner .tb-run{background:#22B38F}#jobsbanner .tb-kick{color:#4fe0bb}#jobsbanner .tb-kick i{background:#22B38F}" +
    "#jobsbanner .tb-h2{background-image:linear-gradient(90deg,#22B38F,#8ff0d3,#4fe0bb,#22B38F)}" +
    "#jobsbanner .tb-cta{background:#22B38F;box-shadow:0 6px 0 #147a60,0 14px 34px rgba(34,179,143,.35)}" +
    ".tb-rev{animation-direction:reverse}" +
    ".tb-jobs{justify-self:center;width:100%;max-width:400px;display:grid;gap:12px;align-content:center;min-height:318px}" +
    ".tb-job{background:#fff;color:#0E2F56;border-radius:14px;padding:14px 18px;border-left:5px solid #22B38F;box-shadow:0 18px 34px rgba(0,0,0,.4);animation:tb-in .6s ease both}" +
    ".tb-job:nth-child(2){transform:translateX(22px)}.tb-job b,.tb-job span,.tb-job small{display:block;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}" +
    ".tb-job b{font-size:16px}.tb-job span{font-size:14px}.tb-job small{color:#5B5D63;font-size:13px}" +
    "@keyframes tb-in{from{opacity:0;translate:46px 0}to{opacity:1;translate:0 0}}" +
    "@media (max-width:820px){.tb-jobs{max-width:none;min-height:0}.tb-job:nth-child(2){transform:none}.tb-job:nth-child(3){display:none}}";

  var style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  var courses = [];
  function lang() { var l = (document.documentElement.lang || "en").slice(0, 2); return T[l] ? l : "en"; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function ticker() {
    var l = lang(), track = root.querySelector(".tb-track");
    if (!track || !courses.length) return;
    function items(copy) {
      return courses.map(function (c) {
        var url = "/training/" + c.slug + "/" + (l !== "en" && c.langs.indexOf(l) > -1 ? l + "/" : "");
        return '<a href="' + esc(url) + '"' + (copy ? ' class="tb-copy2" aria-hidden="true" tabindex="-1"' : "") + ">" + esc(c["title_" + l] || c.title) + "</a>";
      }).join("");
    }
    track.innerHTML = items(false) + items(true);
    track.style.animationDuration = Math.max(40, Math.round(track.scrollWidth / 2 / 70)) + "s"; // about 70 px per second
  }

  function render() {
    var l = lang(), t = T[l], p = l === "en" ? "" : "/" + l;
    var n = courses.length || 29;
    root.setAttribute("aria-label", t.kick);
    root.innerHTML =
      '<i class="tb-glow tb-g1" aria-hidden="true"></i><i class="tb-glow tb-g2" aria-hidden="true"></i>' +
      '<div class="tb-in"><div><p class="tb-kick"><i aria-hidden="true"></i>' + t.kick + "</p>" +
      "<h2>" + t.h1 + ' <span class="tb-h2">' + t.h2 + "</span></h2>" +
      '<p class="tb-p">' + t.p.replace("{n}", n) + "</p>" +
      '<ul class="tb-chips"><li>' + t.c1 + "</li><li>" + t.c2 + "</li><li>" + t.c3 + "</li></ul>" +
      '<div class="tb-act"><a class="tb-cta" href="' + p + '/free-hse-courses/">' + t.cta + ' →</a><a class="tb-ver" href="/verify/">' + t.ver + "</a></div></div>" +
      '<div class="tb-stage" aria-hidden="true"><div class="tb-cert"><b>' + t.cert + "</b><small>" + t.of + "</small>" +
      '<span class="tb-lines"><i></i><i></i><i></i></span><span class="tb-tag">' + t.sample + "</span>" +
      '<span class="tb-seal"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span></div></div></div>' +
      '<div class="tb-run"><span class="tb-label">' + t.line + '</span><div class="tb-view"><div class="tb-track"></div></div></div>';
    ticker();
  }

  /* ---- jobs banner: reads the published jobs page, so it follows the daily update ---- */
  var J = {
    en: { kick: "HSE & quality jobs", h1: "Find your", h2: "next HSE job.", p: "Vacancies in HSE, QA/QC, environment and audit. Updated every day, each with a link to the original posting.",
      c1: "Vacancies: {n}", c2: "Updated daily", c3: "Free to browse", cta: "See all jobs", car: "HSE career centre", line: "New jobs" },
    az: { kick: "SƏTƏM və keyfiyyət üzrə vakansiyalar", h1: "Növbəti işinizi", h2: "tapın.", p: "SƏTƏM, QA/QC, ətraf mühit və audit üzrə vakansiyalar. Hər gün yenilənir, hər birində orijinal elana keçid var.",
      c1: "Vakansiya: {n}", c2: "Hər gün yenilənir", c3: "Baxmaq pulsuzdur", cta: "Bütün vakansiyalar", car: "Karyera mərkəzi", line: "Yeni vakansiyalar" },
    ru: { kick: "Вакансии HSE и качества", h1: "Найдите свою", h2: "следующую работу.", p: "Вакансии по HSE, QA/QC, экологии и аудиту. Обновляются каждый день, у каждой есть ссылка на оригинал объявления.",
      c1: "Вакансий: {n}", c2: "Обновление каждый день", c3: "Просмотр бесплатный", cta: "Все вакансии", car: "Карьерный центр", line: "Новые вакансии" }
  };
  var jobs = [], jobsFor = "", first = 0;

  function cards() {
    var stage = jobsRoot.querySelector(".tb-jobs");
    if (!stage || !jobs.length) return;
    var out = "";
    for (var i = 0; i < Math.min(3, jobs.length); i++) {
      var j = jobs[(first + i) % jobs.length];
      out += '<div class="tb-job" style="animation-delay:' + i * 0.12 + 's"><b>' + esc(j.t) + "</b><span>" + esc(j.co) + "</span><small>" + esc(j.where) + "</small></div>";
    }
    stage.innerHTML = out;
  }

  function jobsRender() {
    var l = lang(), t = J[l], p = l === "en" ? "" : "/" + l;
    var car = '<a class="tb-ver" href="' + p + '/career/">' + t.car + "</a>";
    jobsRoot.setAttribute("aria-label", t.kick);
    jobsRoot.innerHTML =
      '<i class="tb-glow tb-g3" aria-hidden="true"></i><i class="tb-glow tb-g4" aria-hidden="true"></i>' +
      '<div class="tb-in"><div><p class="tb-kick"><i aria-hidden="true"></i>' + t.kick + "</p>" +
      "<h2>" + t.h1 + ' <span class="tb-h2">' + t.h2 + "</span></h2>" +
      '<p class="tb-p">' + t.p + "</p>" +
      '<ul class="tb-chips">' + (jobs.length ? "<li>" + t.c1.replace("{n}", jobs.length) + "</li>" : "") + "<li>" + t.c2 + "</li><li>" + t.c3 + "</li></ul>" +
      '<div class="tb-act"><a class="tb-cta" href="' + p + '/jobs/">' + t.cta + " →</a>" + car + "</div></div>" +
      '<div class="tb-jobs" aria-hidden="true"></div></div>' +
      '<div class="tb-run"' + (jobs.length ? "" : " hidden") + '><span class="tb-label">' + t.line + '</span><div class="tb-view"><div class="tb-track tb-rev"></div></div></div>';
    cards();
    var track = jobsRoot.querySelector(".tb-track");
    function items(copy) {
      return jobs.slice(0, 30).map(function (j) {
        return '<a href="' + p + '/jobs/"' + (copy ? ' class="tb-copy2" aria-hidden="true" tabindex="-1"' : "") + ">" + esc(j.t + " — " + j.where) + "</a>";
      }).join("");
    }
    if (jobs.length) {
      track.innerHTML = items(false) + items(true);
      track.style.animationDuration = Math.max(40, Math.round(track.scrollWidth / 2 / 70)) + "s";
    }
  }

  function jobsLoad() {
    var l = lang();
    jobsRender();
    if (jobsFor === l) return;
    jobsFor = l;
    fetch((l === "en" ? "" : "/" + l) + "/jobs/")
      .then(function (r) { return r.text(); })
      .then(function (html) {
        if (lang() !== l) return;
        var doc = new DOMParser().parseFromString(html, "text/html");
        jobs = [].map.call(doc.querySelectorAll("article.job2"), function (a) {
          function txt(q) { var e = a.querySelector(q); return e ? e.textContent.trim() : ""; }
          return { t: txt("h3"), co: txt(".jco b"), where: txt(".jco span") };
        });
        jobsRender();
      })
      .catch(function () {});
  }

  if (!window.matchMedia("(prefers-reduced-motion:reduce)").matches)
    setInterval(function () { if (jobs.length && !document.hidden) { first = (first + 1) % Math.min(jobs.length, 30); cards(); } }, 3200);

  render();
  jobsLoad();
  fetch("/training/courses.json")
    .then(function (r) { return r.json(); })
    .then(function (list) { courses = list.filter(function (c) { return !PRO.test(c.code); }); render(); })
    .catch(function () { var run = root.querySelector(".tb-run"); if (run) run.hidden = true; });
  new MutationObserver(function () { render(); jobsLoad(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
})();
