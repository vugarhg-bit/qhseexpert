/* Training section: three buttons (HSE, QA/QC, QMS); each one opens its own courses. */
(function(){
  var sec = document.getElementById("training"), grid = document.getElementById("trgridMain");
  if (!sec || !grid) return;
  var QAQC = ["visual-weld-inspection","ndt-methods-awareness","material-receiving-traceability","en-1090-execution-classes-fpc","coating-inspection-basics","bolted-connections-inspection","inspection-test-plans-itp","calibration-measuring-equipment"];
  var QMS = ["iso-9001-awareness","supplier-evaluation-control","risk-objectives-iso-9001","management-review-kpis","document-record-control","internal-audit-iso-19011","ncr-capa-corrective-action"];
  var T = {
    en:{pick:"Choose a section", n:"courses", hse:"Health, safety and environment", qaqc:"Quality assurance and control", qms:"Management systems: ISO 9001, 14001, 45001"},
    az:{pick:"Bölməni seçin", n:"kurs", hse:"Sağlamlıq, təhlükəsizlik və ətraf mühit", qaqc:"Keyfiyyətin təminatı və nəzarəti", qms:"İdarəetmə sistemləri: ISO 9001, 14001, 45001"},
    ru:{pick:"Выберите раздел", n:"курсов", hse:"Охрана труда, безопасность и экология", qaqc:"Обеспечение и контроль качества", qms:"Системы менеджмента: ISO 9001, 14001, 45001"}
  };
  var courses = Array.prototype.slice.call(grid.querySelectorAll("a.course"));
  courses.forEach(function(a){
    var slug = a.getAttribute("href").split("/")[2];
    a.dataset.cat = QAQC.indexOf(slug) >= 0 ? "qaqc" : QMS.indexOf(slug) >= 0 ? "qms" : "hse";
  });
  // Professional auditor courses are management system courses.
  var pro = sec.querySelector(".probtns"), proLabel = pro && pro.previousElementSibling;
  var label = grid.previousElementSibling, team = grid.querySelector(".team"), more = sec.querySelector(".crsmore");

  var css = document.createElement("style");
  css.textContent = ".secpick{margin:22px 0 0;font:700 15px/1.3 Manrope,sans-serif}.secbtns{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:10px 0 18px}.secbtn{min-height:96px;padding:14px;border-radius:16px;border:2px solid #d8d5ce;background:#fff;color:#0B0C0E;text-align:left;cursor:pointer;font:inherit}.secbtn b{display:block;font:800 24px/1.2 Manrope,sans-serif}.secbtn small{display:block;margin-top:4px;font-size:13px;line-height:1.35;opacity:.75}.secbtn[aria-pressed=true]{background:#0B0C0E;border-color:#0B0C0E;color:#fff}#training .sec-off{display:none!important}@media(max-width:700px){.secbtns{grid-template-columns:1fr}.secbtn{min-height:64px}}";
  document.head.appendChild(css);

  var pick = document.createElement("p"), bar = document.createElement("div"), current = "";
  pick.className = "secpick"; bar.className = "secbtns";
  var buttons = [["hse","HSE"],["qaqc","QA/QC"],["qms","QMS"]].map(function(x){
    var b = document.createElement("button");
    b.type = "button"; b.className = "secbtn"; b.dataset.sec = x[0];
    b.innerHTML = "<b>" + x[1] + "</b><small></small><small></small>";
    b.addEventListener("click", function(){ current = x[0]; show(); });
    bar.appendChild(b); return b;
  });
  // Buttons and courses go to the top of the training page, above the certificate and the steps.
  var box = grid.parentNode, top = box.firstElementChild;
  [pick, bar, proLabel, pro, label, grid, more].forEach(function(n){ if (n) box.insertBefore(n, top); });
  var certificate = box.parentNode.querySelector(".certb");
  if (certificate) box.parentNode.insertBefore(box, certificate);

  function off(n, yes){ if (n) n.classList.toggle("sec-off", yes); }
  function show(){
    buttons.forEach(function(b){ b.setAttribute("aria-pressed", String(b.dataset.sec === current)); });
    off(proLabel, current !== "qms"); off(pro, current !== "qms");
    off(label, true); off(more, true); off(team, !current); off(grid, !current);
    courses.forEach(function(a){ off(a, a.dataset.cat !== current); });
  }
  function words(){
    var t = T[document.documentElement.lang] || T.en;
    pick.textContent = t.pick;
    buttons.forEach(function(b){
      var s = b.querySelectorAll("small"), k = b.dataset.sec;
      var n = courses.filter(function(a){ return a.dataset.cat === k; }).length + (k === "qms" && pro ? pro.children.length : 0);
      s[0].textContent = t[k]; s[1].textContent = n + " " + t.n;
    });
  }
  // Course links and titles follow the language of the site.
  var catalogue = {};
  function localise(){
    var lang = document.documentElement.lang, sfx = lang === "ru" || lang === "az" ? lang + "/" : "";
    document.querySelectorAll('a[href^="/training/"]').forEach(function(a){
      var slug = a.getAttribute("href").split("/")[2], c = catalogue[slug];
      if (!c) return;
      a.setAttribute("href", "/training/" + slug + "/" + sfx);
      if (a.classList.contains("trbtn")) a.textContent = (sfx && c["title_" + lang]) || c.title;
    });
  }
  fetch("/training/courses.json", {cache:"no-store"}).then(function(r){ return r.json(); }).then(function(list){
    list.forEach(function(c){ catalogue[c.slug] = c; }); localise();
  }).catch(function(){});
  new MutationObserver(localise).observe(document.documentElement, {attributes:true, attributeFilter:["lang"]});
  new MutationObserver(words).observe(document.documentElement, {attributes:true, attributeFilter:["lang"]});
  words(); show();
})();
