/* QHSE Expert course player upgrade: animated slides, diagrams, scenarios, checklists, readable phone view.
   Extra slides for each course live in assets/course-extra/<lang>.txt. */
(function(){
  if (typeof DATA === "undefined" || !document.getElementById("canvas")) return;
  var canvas = document.getElementById("canvas"), toc = document.getElementById("toc"), stage = document.getElementById("stage");
  var lang = (document.documentElement.lang || "en").slice(0,2);
  var slug = location.pathname.split("/training/")[1]; slug = slug ? slug.split("/")[0] : "";
  var T = {
    en:{flow:"Process map",model:"Visual model",cmp:"Good practice and typical mistakes",good:"Do",bad:"Do not",scen:"Workplace scenario",pick:"What would you do? Choose one answer.",yes:"Correct.",no:"Not the best choice.",list:"Field checklist",tick:"Tick each item as you would on site.",done:"All points covered."},
    az:{flow:"Proses xəritəsi",model:"Əyani model",cmp:"Düzgün təcrübə və tipik səhvlər",good:"Edin",bad:"Etməyin",scen:"İş yerindən vəziyyət",pick:"Siz nə edərdiniz? Bir cavab seçin.",yes:"Düzdür.",no:"Ən yaxşı seçim deyil.",list:"Sahə yoxlama siyahısı",tick:"Sahədə olduğu kimi hər bəndi işarələyin.",done:"Bütün bəndlər yoxlanıldı."},
    ru:{flow:"Схема процесса",model:"Наглядная модель",cmp:"Правильно и типичные ошибки",good:"Делайте",bad:"Не делайте",scen:"Ситуация на рабочем месте",pick:"Как вы поступите? Выберите один ответ.",yes:"Верно.",no:"Это не лучший выбор.",list:"Рабочий чек-лист",tick:"Отметьте каждый пункт, как на объекте.",done:"Все пункты проверены."}
  }[lang];
  if (!T) return;
  var esc = function(s){ return String(s).replace(/[&<>"]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); };

  var link = document.createElement("link"); link.rel = "stylesheet"; link.href = "/assets/course-live.css?v=5"; document.head.appendChild(link);

  /* ---------- extra slides ---------- */
  function pair(x){ var p = x.split("::"); return [p[0].trim(), (p[1]||"").trim()]; }
  function frame(kind, kicker, title, body){
    return '<section class="live live-' + kind + '" data-live="' + kind + '"><p class="kicker">' + esc(kicker) + '</p><h2>' + esc(title) + '</h2>' + body +
      '<div class="foot"><p>' + esc(DATA.course.code + " · " + DATA.course.title) + '</p><p class="pg"></p></div></section>';
  }
  var build = {
    F: function(p){ var st = p.slice(1).map(pair);
      return frame("flow", T.flow, p[0], '<ol class="flow n' + st.length + '">' + st.map(function(s,i){ return '<li style="--i:' + i + '"><span class="dot">' + (i+1) + '</span><h3>' + esc(s[0]) + '</h3><p>' + esc(s[1]) + '</p></li>'; }).join("") + '</ol>'); },
    P: function(p){ var st = p.slice(1).map(pair), n = st.length;
      return frame("ladder", T.model, p[0], '<ol class="ladder">' + st.map(function(s,i){ return '<li style="--i:' + i + ';--w:' + (100 - i * (38 / Math.max(1, n-1))) + '%"><b>' + esc(s[0]) + '</b><span>' + esc(s[1]) + '</span></li>'; }).join("") + '</ol>'); },
    C: function(p){ var st = p.slice(1).map(pair), n = st.length;
      var nodes = st.map(function(s,i){ var a = -Math.PI/2 + i * 2 * Math.PI / n; return '<li style="--i:' + i + ';--x:' + (50 + 37*Math.cos(a)).toFixed(1) + '%;--y:' + (50 + 39*Math.sin(a)).toFixed(1) + '%"><b>' + (i+1) + '. ' + esc(s[0]) + '</b><span>' + esc(s[1]) + '</span></li>'; }).join("");
      return frame("cycle", T.model, p[0], '<div class="cyc"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><ellipse cx="50" cy="50" rx="37" ry="39"/></svg><ol>' + nodes + '</ol></div>'); },
    X: function(p){ var col = function(cls, head, items){ return '<div class="col ' + cls + '"><h3>' + esc(head) + '</h3><ul>' + items.split(";").map(function(x,i){ return '<li style="--i:' + i + '">' + esc(x.trim()) + '</li>'; }).join("") + '</ul></div>'; };
      return frame("cmp", T.cmp, p[0], '<div class="cmp">' + col("yes", T.good, p[1]) + col("no", T.bad, p[2]) + '</div>'); },
    S: function(p){ var opts = p.slice(2).map(function(o){ o = o.trim(); var x = pair(o.slice(1)); return {ok:o.charAt(0) === "+", text:x[0], why:x[1]}; });
      for (var i = opts.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i+1)), t = opts[i]; opts[i] = opts[j]; opts[j] = t; }
      return frame("scen", T.scen, p[0], '<p class="sit">' + esc(p[1]) + '</p><p class="ask">' + esc(T.pick) + '</p><div class="opts">' + opts.map(function(o){ return '<button type="button" data-ok="' + (o.ok?1:0) + '" data-why="' + esc(o.why) + '">' + esc(o.text) + '</button>'; }).join("") + '</div><p class="fb" role="status"></p>'); },
    L: function(p){ return frame("check", T.list, p[0], '<p class="ask">' + esc(T.tick) + '</p><div class="ticks">' + p.slice(1).map(function(x,i){ return '<label style="--i:' + i + '"><input type="checkbox"><span>' + esc(x.trim()) + '</span></label>'; }).join("") + '</div><p class="fb" role="status"></p>'); }
  };

  canvas.addEventListener("click", function(e){
    var b = e.target.closest(".opts button"); if (!b) return;
    var box = b.closest("section"), ok = b.dataset.ok === "1";
    box.querySelectorAll(".opts button").forEach(function(x){ x.classList.remove("right","wrong"); if (ok && x !== b) x.classList.add("dim"); else x.classList.remove("dim"); });
    b.classList.add(ok ? "right" : "wrong");
    box.querySelector(".fb").textContent = (ok ? T.yes : T.no) + " " + b.dataset.why;
  });
  canvas.addEventListener("change", function(e){
    var box = e.target.closest(".live-check"); if (!box) return;
    var all = box.querySelectorAll("input"), n = box.querySelectorAll("input:checked").length;
    box.querySelector(".fb").textContent = n + " / " + all.length + (n === all.length ? " · " + T.done : "");
  });

  /* ---------- animation on every slide ---------- */
  var original = window.show;
  window.show = function(i){
    original(i);
    var s = canvas.querySelector("section"); if (!s) return;
    s.querySelectorAll("ul.list li,.cards>*,.steps>*,.rules>*,.split .item").forEach(function(n,k){ n.style.setProperty("--i", k); });
    var pg = s.querySelector(".foot .pg"); if (pg) pg.textContent = i + 1;
    s.classList.add("anim");
  };
  // Swipe between slides on touch screens.
  var x0 = null;
  stage.addEventListener("touchstart", function(e){ x0 = e.changedTouches[0].clientX; }, {passive:true});
  stage.addEventListener("touchend", function(e){
    if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 60) document.getElementById(dx < 0 ? "next" : "prev").click();
  }, {passive:true});

  /* ---------- phones: the whole slide on one screen ---------- */
  var phone = window.matchMedia("(max-width:820px)"), waiting = false;
  var ABOUT = {en:"About the course", az:"Kurs haqqında", ru:"О курсе"}[lang];
  var intro = document.querySelector(".intro");
  if (intro){
    var about = document.createElement("button");
    about.type = "button"; about.className = "about"; about.textContent = "ⓘ " + ABOUT; about.setAttribute("aria-expanded", "false");
    about.onclick = function(){ about.setAttribute("aria-expanded", intro.classList.toggle("open")); fitPhone(); };
    var h1 = intro.querySelector("h1"); h1.parentNode.insertBefore(about, h1.nextSibling);
  }
  function put(el, name, value){ el.style.setProperty(name, value, "important"); }
  function fitPhone(){
    var sec = canvas.querySelector("section");
    ["height","overflow"].forEach(function(n){ stage.style.removeProperty(n); canvas.style.removeProperty(n); });
    if (sec){ ["width","min-height","transform","transform-origin"].forEach(function(n){ sec.style.removeProperty(n); }); }
    if (!sec || !phone.matches || !stage.clientWidth) return;
    var W = stage.clientWidth, controls = stage.parentNode.querySelector(".controls"), bar = stage.parentNode.querySelector(".bar");
    var below = controls.offsetHeight + bar.offsetHeight + 8;
    var top = stage.getBoundingClientRect().top + window.pageYOffset;
    var H = window.innerHeight - below - top;
    if (intro && intro.classList.contains("open")) H = window.innerHeight - below; /* info is open: use a full screen once scrolled */
    H = Math.max(280, H);
    var measure = function(k){ put(sec, "width", (W / k) + "px"); put(sec, "min-height", "0"); return sec.offsetHeight; };
    var k = 1;
    if (measure(1) > H){
      var lo = 0.35, hi = 1;
      for (var i = 0; i < 9; i++){ var mid = (lo + hi) / 2; if (measure(mid) * mid <= H) lo = mid; else hi = mid; }
      k = lo; measure(k);
    }
    put(sec, "min-height", (H / k) + "px");
    put(sec, "transform-origin", "0 0"); put(sec, "transform", "scale(" + k + ")");
    put(canvas, "height", H + "px"); put(canvas, "overflow", "hidden");
    put(stage, "height", H + "px"); put(stage, "overflow", "hidden");
  }
  function refit(){ if (waiting) return; waiting = true; requestAnimationFrame(function(){ waiting = false; fitPhone(); }); }
  new MutationObserver(refit).observe(canvas, {childList:true, subtree:true, characterData:true});
  window.addEventListener("resize", refit);
  window.addEventListener("load", refit);
  canvas.addEventListener("load", refit, true);
  link.addEventListener("load", refit);
  if (document.fonts) document.fonts.ready.then(refit);
  document.getElementById("tCourse").addEventListener("click", refit);
  ["prev","next"].forEach(function(id){ document.getElementById(id).addEventListener("click", function(){
    if (phone.matches && stage.getBoundingClientRect().top < 0) stage.scrollIntoView();
  }); });

  /* ---------- insert the course's own slides between its parts ---------- */
  function insert(made){
    var slides = DATA.slides, before = DATA.titles.slice();
    var tocAt = Array.prototype.map.call(toc.querySelectorAll("button"), function(b, k){
      if (k === 0) return 0;
      for (var i = 1; i < before.length; i++) if (before[i].split(" — ")[0] === b.textContent) return i;
      return 0;
    });
    var dividers = slides.map(function(h,i){ return /^<section[^>]*class="[^"]*divider/.test(h) ? i : -1; }).filter(function(i){ return i >= 0; });
    var end = slides.length - 1;
    // flow after part 1, model after part 2, do/don't after part 3, scenario after part 4, checklist near the end
    var places = made.map(function(m, k){ return m.kind === "L" ? end : (dividers[k+1] !== undefined ? dividers[k+1] : end); });
    for (var k = made.length - 1; k >= 0; k--) {
      var at = places[k];
      slides.splice(at, 0, made[k].html); DATA.titles.splice(at, 0, made[k].title); DATA.notes.splice(at, 0, "");
    }
    Array.prototype.forEach.call(toc.querySelectorAll("button"), function(b, k){
      var old = tocAt[k], now = old + places.filter(function(p){ return p <= old; }).length;
      b.onclick = function(){ window.show(now); };
    });
    var intro = document.querySelector(".intro");
    if (intro) intro.querySelectorAll("p").forEach(function(p){ p.innerHTML = p.innerHTML.replace(/\b\d+(?=\s+(slides|slayd|слайд))/i, slides.length); });
  }
  fetch("/assets/course-extra/" + lang + ".txt?v=3").then(function(r){ return r.ok ? r.text() : ""; }).then(function(text){
    var block = text.split(/^# /m).filter(function(b){ return b.split("\n")[0].trim() === slug; })[0];
    if (!block) return;
    var made = block.split("\n").slice(1).filter(function(l){ return /^[FPCXSL]: /.test(l); }).map(function(l){
      var p = l.slice(3).split(" | ").map(function(x){ return x.trim(); });
      return {kind:l.charAt(0), title:p[0], html:build[l.charAt(0)](p)};
    });
    insert(made);
    window.show(0);
  }).catch(function(){});
  window.show(0);
})();
