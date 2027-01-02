/* Home page promos (EN / AZ / RU): training banner (#trainbanner), jobs banner (#jobsbanner) and a full-width
   vacancy strip (#jobstrip). Courses come from courses.json, vacancies from the published jobs page. */
(function () {
  var root = document.getElementById("trainbanner"), jobsRoot = document.getElementById("jobsbanner"), strip = document.getElementById("jobstrip");
  if (!root || !jobsRoot || !strip) return;

  var T = {
    en: {
      kick: "Online HSE & quality training", h1: "Learn free.", h2: "Get certified.",
      p: "{n} self-study courses with a final exam. Register a numbered certificate that employers can check online for $20.",
      price: "Certificate — $20",
      cta: "Choose a course", ver: "Verify a certificate", cert: "Certificate", of: "of completion", sample: "Sample", line: "Courses"
    },
    az: {
      kick: "SƏTƏM və keyfiyyət üzrə onlayn təlim", h1: "Pulsuz öyrənin.", h2: "Sertifikat alın.",
      p: "Yekun imtahanlı {n} kurs. İşəgötürənin onlayn yoxlaya bildiyi nömrəli sertifikatın qeydiyyatı $20.",
      price: "Sertifikat — $20",
      cta: "Kurs seçin", ver: "Sertifikatı yoxlayın", cert: "Sertifikat", of: "kursu bitirmə haqqında", sample: "Nümunə", line: "Kurslar"
    },
    ru: {
      kick: "Онлайн-обучение HSE и качеству", h1: "Учитесь бесплатно.", h2: "Получите сертификат.",
      p: "Курсы с итоговым экзаменом: {n}. Регистрация номерного сертификата, который работодатель проверит онлайн, — $20.",
      price: "Сертификат — $20",
      cta: "Выбрать курс", ver: "Проверить сертификат", cert: "Сертификат", of: "о прохождении курса", sample: "Образец", line: "Курсы"
    }
  };
  var PRO = /^QE-IA[PES]-/; // professional-level courses are priced differently
  var TILES = [["work-at-height", "c-height"], ["confined-space-entry", "c-confined"], ["lifting-operations-rigging", "c-lift"],
    ["permit-to-work", "c-permit"], ["hazard-identification-risk-assessment", "c-risk"], ["internal-audit-iso-19011", "c-audit"]];
  var X = { en: { ring: "FREE COURSE • FREE EXAM • ", now: "Learn today:", big: "vacancies now" },
    az: { ring: "PULSUZ KURS • PULSUZ İMTAHAN • ", now: "Bu gün öyrənin:", big: "aktual vakansiya" },
    ru: { ring: "КУРС БЕСПЛАТНО • ЭКЗАМЕН БЕСПЛАТНО • ", now: "Изучите сегодня:", big: "вакансий сейчас" } };

  var courses = [], jobs = [], jobsFor = "", word = 0, counted = false;
  var still = window.matchMedia("(prefers-reduced-motion:reduce)").matches;
  function lang() { var l = (document.documentElement.lang || "en").slice(0, 2); return T[l] ? l : "en"; }
  function pre() { var l = lang(); return l === "en" ? "" : "/" + l; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function courseUrl(c) { var l = lang(); return "/training/" + c.slug + "/" + (l !== "en" && c.langs.indexOf(l) > -1 ? l + "/" : ""); }
  function title(c) { return c["title_" + lang()] || c.title; }
  var COPY = ' class="pb-copy" aria-hidden="true" tabindex="-1"';

  /* a running line: the items twice, so the loop has no seam */
  function fill(track, make, speed) {
    if (!track) return;
    track.innerHTML = make(false) + make(true);
    track.style.animationDuration = Math.max(30, Math.round(track.scrollWidth / 2 / (speed || 70))) + "s";
  }
  function jobLink(j, i, copy, inner, cls) {
    return '<a href="' + esc(j.url || pre() + "/talent/candidates/#vacancies") + '" data-job="' + i + '" target="_blank" rel="noopener nofollow" class="' + cls + (copy ? ' pb-copy" aria-hidden="true" tabindex="-1' : "") + '">' + inner + "</a>";
  }
  function jobLine(copy) { return jobs.slice(0, 30).map(function (j, i) { return jobLink(j, i, copy, esc(j.t + " — " + j.where), "pb-item"); }).join(""); }

  function head(t, extra) {
    return '<p class="pb-kick"><i></i>' + t.kick + "</p><h2>" + t.h1 + " <em>" + t.h2 + "</em></h2>" + extra;
  }

  /* ---- training ---- */
  function render() {
    var l = lang(), t = T[l], x = X[l], p = pre();
    root.setAttribute("aria-label", t.kick);
    root.innerHTML =
      '<div class="pb-card pb-train"><div class="pb-main">' +
      head(t, '<p class="pb-now">' + x.now + ' <a class="pb-word" href="' + p + '/free-hse-courses/"></a></p><p class="pb-p">' + t.p.replace("{n}", courses.length || 29) + '</p><p class="pb-price">' + t.price + "</p>") +
      '<div class="pb-act"><a class="pb-cta" href="' + p + '/free-hse-courses/">' + t.cta + ' <span>→</span></a><a class="pb-alt" href="/verify/">' + t.ver + "</a></div></div>" +
      '<div class="pb-wall"><div class="pb-col"><div class="pb-roll"></div></div><div class="pb-col"><div class="pb-roll pb-down"></div></div></div>' +
      '<div class="pb-badge" aria-hidden="true"><svg viewBox="0 0 120 120"><defs><path id="pbRing" d="M60 60m-46 0a46 46 0 1 1 92 0a46 46 0 1 1 -92 0"/></defs><text><textPath href="#pbRing" textLength="286">' + esc(x.ring + (x.ring.length < 30 ? x.ring : "")) + '</textPath></text></svg><b>$0</b></div>' +
      '<div class="pb-tape"><div class="pb-track"></div></div></div>';
    if (!courses.length) { root.querySelector(".pb-tape").hidden = true; root.querySelector(".pb-now").hidden = true; return; }
    var tiles = TILES.map(function (x) { var c = courses.filter(function (c) { return c.slug === x[0]; })[0]; return c && { c: c, img: x[1] }; }).filter(Boolean);
    [].forEach.call(root.querySelectorAll(".pb-roll"), function (roll, k) {
      var part = tiles.filter(function (_, i) { return i % 2 === k; });
      function make(copy) {
        return part.map(function (x) {
          return '<a href="' + courseUrl(x.c) + '" class="pb-tile' + (copy ? ' pb-copy" aria-hidden="true" tabindex="-1' : "") + '"><img src="/assets/img/' + x.img + '.webp" alt="" width="600" height="400" loading="lazy"><span>' + esc(title(x.c)) + "</span></a>";
        }).join("");
      }
      roll.innerHTML = make(false) + make(true);
    });
    fill(root.querySelector(".pb-track"), function (copy) {
      return courses.map(function (c) { return '<a class="pb-item' + (copy ? ' pb-copy" aria-hidden="true" tabindex="-1' : "") + '" href="' + courseUrl(c) + '">' + esc(title(c)) + "</a>"; }).join("");
    });
    rotate(0);
  }
  function rotate(step) {
    var a = root.querySelector(".pb-word");
    if (!a || !courses.length) return;
    word = (word + step) % courses.length;
    a.textContent = title(courses[word]);
    a.href = courseUrl(courses[word]);
    a.classList.remove("pb-in"); void a.offsetWidth; a.classList.add("pb-in");
  }

  /* ---- jobs ---- */
  var J = {
    en: { kick: "HSE & quality jobs", h1: "Find your", h2: "next HSE job.", p: "Vacancies in HSE, QA/QC, environment and audit. Updated every day, each with a link to the original posting.",
      c1: "Vacancies: {n}", c2: "Updated daily", cta: "See all jobs", car: "HSE career centre", line: "New jobs" },
    az: { kick: "SƏTƏM və keyfiyyət üzrə vakansiyalar", h1: "Növbəti işinizi", h2: "tapın.", p: "SƏTƏM, QA/QC, ətraf mühit və audit üzrə vakansiyalar. Hər gün yenilənir, hər birində orijinal elana keçid var.",
      c1: "Vakansiya: {n}", c2: "Hər gün yenilənir", cta: "Bütün vakansiyalar", car: "Karyera mərkəzi", line: "Yeni vakansiyalar" },
    ru: { kick: "Вакансии HSE и качества", h1: "Найдите свою", h2: "следующую работу.", p: "Вакансии по HSE, QA/QC, экологии и аудиту. Обновляются каждый день, у каждой есть ссылка на оригинал объявления.",
      c1: "Вакансий: {n}", c2: "Обновление каждый день", cta: "Все вакансии", car: "Карьерный центр", line: "Новые вакансии" }
  };
  function jobsRender() {
    var l = lang(), t = J[l], x = X[l], p = pre();
    jobsRoot.setAttribute("aria-label", t.kick);
    jobsRoot.innerHTML =
      '<div class="pb-card pb-jobs"><div class="pb-main">' +
      head(t, '<p class="pb-count"' + (jobs.length ? "" : " hidden") + '><strong>' + (counted || still ? jobs.length : 0) + "</strong><span>" + x.big + "<br>" + t.c2 + "</span></p>" + '<p class="pb-p">' + t.p + "</p>") +
      '<div class="pb-act"><a class="pb-cta" href="' + p + '/talent/candidates/#vacancies">' + t.cta + ' <span>→</span></a><a class="pb-alt" href="' + p + '/career/">' + t.car + "</a></div></div>" +
      '<div class="pb-wall"><div class="pb-col"><div class="pb-roll"></div></div><div class="pb-col"><div class="pb-roll pb-down"></div></div></div>' +
      '<div class="pb-tape"' + (jobs.length ? "" : " hidden") + '><div class="pb-track pb-rev"></div></div></div>';
    if (jobs.length) {
      [].forEach.call(jobsRoot.querySelectorAll(".pb-roll"), function (roll, k) {
        function make(copy) {
          var out = "";
          for (var i = k; i < Math.min(jobs.length, 12); i += 2) {
            var j = jobs[i];
            out += jobLink(j, i, copy, "<b>" + esc(j.t) + "</b><span>" + esc(j.co) + "</span><small>● " + esc(j.where) + "</small>", "pb-job");
          }
          return out;
        }
        roll.innerHTML = make(false) + make(true);
      });
      fill(jobsRoot.querySelector(".pb-track"), jobLine);
      count();
    }
    strip.setAttribute("aria-label", t.line);
    strip.innerHTML = '<a class="pb-label" href="' + p + '/talent/candidates/#vacancies"><i></i>' + t.line + '</a><div class="pb-view"><div class="pb-track"></div></div>';
    if (jobs.length) fill(strip.querySelector(".pb-track"), jobLine);
  }
  function count() { /* the number of vacancies counts up the first time it is seen */
    var el = jobsRoot.querySelector(".pb-count strong");
    if (!el || counted || still || !window.IntersectionObserver) { if (el) el.textContent = jobs.length; return; }
    var io = new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting) return;
      io.disconnect(); counted = true;
      var t0 = performance.now();
      (function tick(now) { var k = Math.max(0, Math.min(1, (now - t0) / 1400)); el.textContent = Math.round(jobs.length * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(tick); })(t0);
    });
    io.observe(el);
  }

  var M = {
    en: { h: "You are going to the client's website", p: "You are leaving for the client's website to apply. QHSE Expert is not the employer. Never pay to apply for a job.", go: "Go to the website", no: "Cancel" },
    az: { h: "Müştərinin saytına keçirsiniz", p: "Müraciət etmək üçün müştərinin saytına keçirsiniz. QHSE Expert işəgötürən deyil. Müraciət üçün heç vaxt pul ödəməyin.", go: "Sayta keç", no: "Ləğv et" },
    ru: { h: "Вы переходите на сайт клиента", p: "Вы переходите на сайт клиента, чтобы откликнуться на вакансию. QHSE Expert не является работодателем. Никогда не платите за отклик.", go: "Перейти на сайт", no: "Отмена" }
  };
  var modal = document.createElement("div"), opener = null;
  modal.className = "pb-modal";
  modal.hidden = true;
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");
  document.body.appendChild(modal);
  function shut() { if (modal.hidden) return; modal.hidden = true; if (opener && document.contains(opener)) opener.focus(); }
  function pick(e) {
    var a = e.target.closest && e.target.closest("a[data-job]");
    if (!a) return;
    var j = jobs[a.getAttribute("data-job")], m = M[lang()];
    if (!j || !j.url) return;
    e.preventDefault();
    opener = a;
    modal.innerHTML = '<div class="pb-box"><h3>' + m.h + '</h3><p><b>' + esc(j.t) + "</b><br>" + esc(j.co + " · " + j.where) + "</p><p>" + m.p + '</p><div><a class="pb-go" href="' + esc(j.url) + '" target="_blank" rel="noopener nofollow">' + m.go + ' →</a><button type="button" class="pb-no">' + m.no + "</button></div></div>";
    modal.hidden = false;
    modal.querySelector(".pb-go").focus();
  }
  strip.addEventListener("click", pick);
  jobsRoot.addEventListener("click", pick);
  modal.addEventListener("click", function (e) { if (e.target === modal || e.target.closest(".pb-no")) shut(); else if (e.target.closest(".pb-go")) setTimeout(shut, 100); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") shut(); });

  function jobsLoad() {
    var l = lang();
    jobsRender();
    if (jobsFor === l) return;
    jobsFor = l;
    fetch((l === "en" ? "" : "/" + l) + "/talent/candidates/")
      .then(function (r) { return r.text(); })
      .then(function (html) {
        if (lang() !== l) return;
        var doc = new DOMParser().parseFromString(html, "text/html");
        jobs = [].map.call(doc.querySelectorAll("article.job2"), function (a) {
          function txt(q) { var e = a.querySelector(q); return e ? e.textContent.trim() : ""; }
          var b = a.querySelector(".jbapply"), url = b ? b.getAttribute("data-url") || "" : "";
          return { t: txt("h3"), co: txt(".jco b"), where: txt(".jco span"), url: /^https:\/\//.test(url) ? url : "" };
        });
        jobsRender();
      })
      .catch(function () {});
  }


  var css =
    "#trainbanner,#jobsbanner{display:block;padding:16px max(12px,calc((100vw - 1260px)/2)) 0;background:#0B0C0E}#jobsbanner{padding-bottom:16px}" +
    "#trainbanner *,#jobsbanner *,#jobstrip *{box-sizing:border-box}" +
    ".pb-card{position:relative;overflow:hidden;border-radius:30px;display:grid;grid-template-columns:1.1fr 1fr;isolation:isolate}" +
    ".pb-train{background:radial-gradient(120% 130% at 0% 0%,#FFB13D 0%,#FF5B1F 45%,#E4234F 100%);color:#0B0C0E}" +
    ".pb-jobs{background:radial-gradient(90% 120% at 100% 0%,#16463a 0%,#0c1f25 45%,#090d14 100%);color:#fff;border:1px solid rgba(200,255,61,.22)}" +
    ".pb-card:before{content:'';position:absolute;z-index:-1;inset:-60px;background-image:linear-gradient(rgba(255,255,255,.13) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.13) 1px,transparent 1px);background-size:56px 56px;-webkit-mask-image:radial-gradient(circle at 30% 30%,#000,transparent 70%);mask-image:radial-gradient(circle at 30% 30%,#000,transparent 70%);animation:pb-grid 9s linear infinite}" +
    ".pb-jobs:before{background-image:linear-gradient(rgba(200,255,61,.16) 1px,transparent 1px),linear-gradient(90deg,rgba(200,255,61,.16) 1px,transparent 1px)}" +
    "@keyframes pb-grid{to{transform:translate(56px,56px)}}" +
    ".pb-main{padding:40px 16px 96px 46px;min-width:0}" +
    ".pb-kick{display:inline-flex;align-items:center;gap:9px;margin:0;padding:7px 15px;border-radius:99px;background:rgba(11,12,14,.88);color:#fff;font-weight:700;font-size:12px;letter-spacing:.12em;text-transform:uppercase}" +
    ".pb-kick i,.pb-label i{width:8px;height:8px;flex:none;border-radius:50%;background:#C8FF3D;animation:pb-pulse 1.6s infinite}" +
    "@keyframes pb-pulse{0%{box-shadow:0 0 0 0 rgba(200,255,61,.9)}100%{box-shadow:0 0 0 12px rgba(200,255,61,0)}}" +
    ".pb-card h2{margin:18px 0 12px;font-size:clamp(32px,4.1vw,54px);line-height:1;letter-spacing:-.035em;font-weight:800;color:inherit}" +
    ".pb-card h2 em{display:block;font-style:normal;color:#fff}.pb-jobs h2 em{color:#C8FF3D}" +
    ".pb-now{margin:0 0 12px;font-weight:700;font-size:15px;min-height:74px}.pb-word{display:table;margin-top:6px;padding:8px 16px;border-radius:12px;background:#fff;color:#0B0C0E!important;font-size:18px;text-decoration:none;box-shadow:6px 6px 0 rgba(11,12,14,.9)}" +
    ".pb-word.pb-in{animation:pb-flip .55s cubic-bezier(.2,1.4,.4,1)}@keyframes pb-flip{from{transform:rotateX(90deg);opacity:0}}" +
    ".pb-p{margin:0;max-width:33em;font-size:16px;line-height:1.55;font-weight:500}.pb-jobs .pb-p{color:#c3d0d8}" +
    ".pb-count{display:flex;align-items:center;gap:16px;margin:0 0 14px}.pb-count[hidden]{display:none}.pb-count strong{font-size:clamp(64px,8vw,104px);line-height:.95;letter-spacing:-.05em;color:#C8FF3D;font-variant-numeric:tabular-nums}.pb-count span{font-weight:700;font-size:16px;line-height:1.4}" +
    ".pb-act{display:flex;flex-wrap:wrap;gap:14px;align-items:center;margin-top:24px}" +
    ".pb-card .pb-cta{position:relative;overflow:hidden;display:inline-flex;gap:14px;align-items:center;padding:10px 10px 10px 26px;border-radius:99px;background:#0B0C0E;color:#fff;font-weight:800;font-size:17px;text-decoration:none;box-shadow:0 16px 32px rgba(0,0,0,.35);transition:transform .25s}" +
    ".pb-cta span{display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:#fff;color:#0B0C0E;animation:pb-nudge 1.4s ease-in-out infinite}@keyframes pb-nudge{50%{transform:translateX(-5px)}}" +
    ".pb-card .pb-cta:hover{transform:translateY(-3px) scale(1.03)}.pb-jobs .pb-cta{background:#C8FF3D;color:#0B0C0E}.pb-jobs .pb-cta span{background:#0B0C0E;color:#C8FF3D}" +
    ".pb-card .pb-alt{color:inherit;font-weight:700;padding:10px 4px}" +
    ".pb-wall{position:relative;display:grid;grid-template-columns:1fr 1fr;gap:14px;padding:0 30px;transform:rotate(5deg) scale(1.08);min-height:470px}" +
    ".pb-col{position:relative;overflow:hidden}.pb-roll{position:absolute;left:0;right:0;top:0;display:flex;flex-direction:column;animation:pb-up 22s linear infinite}.pb-down{animation-direction:reverse}" +
    "@keyframes pb-up{to{transform:translateY(-50%)}}.pb-wall:hover .pb-roll,.pb-wall:focus-within .pb-roll{animation-play-state:paused}" +
    ".pb-tile{position:relative;display:block;flex:none;margin-bottom:14px;border-radius:18px;overflow:hidden;background:#0B0C0E;aspect-ratio:4/5;box-shadow:0 14px 30px rgba(0,0,0,.3)}.pb-tile img{width:100%;height:100%;object-fit:cover;transition:transform .5s}.pb-tile:hover img{transform:scale(1.08)}" +
    ".pb-tile span{position:absolute;left:10px;right:10px;bottom:10px;padding:9px 12px;border-radius:12px;background:rgba(11,12,14,.78);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);color:#fff;font-weight:700;font-size:13px;line-height:1.3}" +
    ".pb-card .pb-job{display:block;flex:none;margin-bottom:14px;padding:16px;border-radius:18px;background:rgba(255,255,255,.09);border:1px solid rgba(255,255,255,.16);color:#fff;text-decoration:none;line-height:1.4;transition:background .2s,border-color .2s}.pb-card .pb-job:hover{background:#fff;color:#0B0C0E;border-color:#C8FF3D}" +
    ".pb-job b,.pb-job span,.pb-job small{display:block}.pb-job b{font-size:15px}.pb-job span{font-size:13px;opacity:.8;margin:5px 0 9px}.pb-job small{font-size:12px;font-weight:700;color:#C8FF3D}.pb-job:hover small{color:#147a60}" +
    ".pb-badge{position:absolute;z-index:3;right:22px;top:22px;width:112px;height:112px;border-radius:50%;background:#C8FF3D;color:#0B0C0E;display:grid;place-items:center;box-shadow:0 12px 30px rgba(0,0,0,.3)}.pb-badge svg{position:absolute;inset:0;animation:pb-spin 14s linear infinite}.pb-badge text{font-size:10.5px;font-weight:800;fill:#0B0C0E}.pb-badge b{font-size:28px;font-weight:900}@keyframes pb-spin{to{transform:rotate(360deg)}}" +
    ".pb-tape{position:absolute;z-index:4;left:-20px;right:-20px;bottom:18px;overflow:hidden;background:#0B0C0E;color:#fff;transform:rotate(-1.2deg)}.pb-jobs .pb-tape{background:#C8FF3D;color:#0B0C0E;transform:rotate(1.2deg)}.pb-tape[hidden]{display:none}" +
    ".pb-track{display:flex;width:max-content;animation:pb-run linear infinite}.pb-rev{animation-direction:reverse}@keyframes pb-run{to{transform:translateX(-50%)}}" +
    ".pb-tape:hover .pb-track,.pb-tape:focus-within .pb-track,#jobstrip:hover .pb-track,#jobstrip:focus-within .pb-track{animation-play-state:paused}" +
    ".pb-tape .pb-item,#jobstrip .pb-item{white-space:nowrap;color:inherit;text-decoration:none;font-weight:700;font-size:15px;line-height:20px;padding:13px 0}.pb-item:after{content:'✦';margin:0 20px;opacity:.6}.pb-item:hover{text-decoration:underline!important}" +
    "#jobstrip{display:flex;align-items:stretch;width:100%;min-height:48px;overflow:hidden;background:linear-gradient(90deg,#090d14,#10302b,#090d14);color:#fff;border-bottom:2px solid #C8FF3D}#jobstrip[hidden]{display:none}" +
    "#jobstrip .pb-label{display:flex;flex:none;align-items:center;gap:10px;position:relative;z-index:1;padding:0 18px;background:#C8FF3D;color:#0B0C0E;font-weight:800;font-size:12px;letter-spacing:.06em;text-transform:uppercase;text-decoration:none;white-space:nowrap}" +
    "#jobstrip .pb-label i{background:#0B0C0E;animation:none}#jobstrip .pb-view{flex:1;min-width:0;overflow:hidden}" +
    ".pb-modal{position:fixed;inset:0;z-index:1200;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(5,8,14,.72);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px)}.pb-modal[hidden]{display:none}" +
    ".pb-box{box-sizing:border-box;max-width:430px;width:100%;max-height:100%;overflow:auto;background:#fff;color:#0E2F56;border-radius:20px;padding:26px;line-height:1.5}.pb-box h3{margin:0 0 10px;font-size:21px}" +
    ".pb-box div{display:flex;flex-wrap:wrap;gap:10px}.pb-box .pb-go,.pb-box .pb-no{padding:12px 20px;border-radius:99px;font-family:inherit;font-weight:700;font-size:15px;line-height:1.2;cursor:pointer}" +
    ".pb-box .pb-go{background:#FF5B1F;color:#0B0C0E;text-decoration:none}.pb-box .pb-no{background:#fff;color:#0E2F56;border:1px solid #c9ced8}" +
    ".pb-price{display:none}" +
    "@media (max-width:860px){#trainbanner,#jobsbanner{padding-top:10px}#jobsbanner{padding-bottom:10px}.pb-card{grid-template-columns:minmax(0,1fr);border-radius:20px}.pb-main{padding:16px 16px 12px}" +
    ".pb-kick{font-size:10px;padding:5px 11px;letter-spacing:.08em}.pb-card h2{font-size:25px;line-height:1.08;margin:10px 0 8px}.pb-card .pb-p,.pb-badge{display:none}" +
    ".pb-now{min-height:0;margin:0;font-size:0}.pb-word{margin:0;padding:6px 11px;font-size:13px;box-shadow:3px 3px 0 rgba(11,12,14,.9)}.pb-price{display:inline-block;margin:10px 0 0;padding:5px 12px;border-radius:99px;background:#C8FF3D;color:#0B0C0E;font-weight:800;font-size:13px}" +
    ".pb-count{gap:10px;margin:0}.pb-count strong{font-size:40px}.pb-count span{font-size:12px}" +
    ".pb-act{margin-top:12px;gap:12px}.pb-card .pb-cta{font-size:15px;padding:6px 6px 6px 18px;gap:10px}.pb-cta span{width:30px;height:30px}.pb-card .pb-alt{font-size:13px;padding:6px 0}" +
    ".pb-wall{min-height:0;height:104px;padding:0 12px;gap:10px;transform:none;margin-bottom:52px}.pb-col{border-radius:14px}.pb-tile{aspect-ratio:auto;height:104px;margin-bottom:10px;border-radius:14px}" +
    ".pb-tile span{width:1px;height:1px;overflow:hidden;clip-path:inset(50%);padding:0}" +
    ".pb-jobs .pb-wall{grid-template-columns:minmax(0,1fr)}.pb-jobs .pb-col+.pb-col{display:none}.pb-card .pb-job{height:94px;overflow:hidden;margin-bottom:10px;padding:10px 14px;border-radius:14px}.pb-job b,.pb-job span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.pb-job span{margin:3px 0}" +
    ".pb-tape{bottom:9px}.pb-tape .pb-item{font-size:13px;padding:8px 0}#jobstrip .pb-label{padding:0 10px;font-size:10px}}" +
    "@media (prefers-reduced-motion:reduce){#trainbanner *,#jobsbanner *,#jobstrip *,.pb-card:before{animation:none!important}.pb-copy{display:none!important}.pb-tape .pb-track,#jobstrip .pb-track{width:auto;overflow-x:auto}.pb-col{overflow-y:auto}}";
  var style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  if (!still) setInterval(function () { if (!document.hidden) rotate(1); }, 2600);

  render();
  jobsLoad();
  fetch("/training/courses.json")
    .then(function (r) { return r.json(); })
    .then(function (list) { courses = list.filter(function (c) { return !PRO.test(c.code); }); render(); })
    .catch(function () {});
  new MutationObserver(function () { render(); jobsLoad(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
})();
