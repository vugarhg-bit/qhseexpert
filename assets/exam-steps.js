/* QHSE Expert — exam one step at a time: one registration field, then one question per screen.
   Works on top of the course page markup (#examStart, #qform, #submit); scoring stays in the page. */
(function(){
  var $ = function(id){ return document.getElementById(id); };
  var start = $("examStart"), form = $("qform"), submit = $("submit"), begin = $("begin");
  if (!start || !form || !submit || !begin) return;
  var T = {
    en:{next:"Next →", back:"← Back", step:"Step {n} of {t}", q:"Question {n} of {t}", name:"Please enter your full name.", mail:"Please enter a valid e-mail.", pick:"Choose an answer to continue."},
    az:{next:"Növbəti →", back:"← Geri", step:"Addım {n} / {t}", q:"Sual {n} / {t}", name:"Tam adınızı yazın.", mail:"Düzgün e-poçt ünvanı yazın.", pick:"Davam etmək üçün cavab seçin."},
    ru:{next:"Далее →", back:"← Назад", step:"Шаг {n} из {t}", q:"Вопрос {n} из {t}", name:"Введите полное имя.", mail:"Введите правильный e-mail.", pick:"Выберите ответ, чтобы продолжить."}
  }[(document.documentElement.lang || "en").slice(0,2)];
  if (!T) return;

  var css = document.createElement("style");
  css.textContent = ".st-off{display:none!important}.st-count{font-weight:700;margin:14px 0 4px}.st-bar{height:6px;border-radius:6px;background:#e3e9f0;overflow:hidden}.st-bar i{display:block;height:100%;background:var(--grn,#16a37b)}.st-nav{display:flex;gap:10px;justify-content:space-between;flex-wrap:wrap;margin:14px 0}.st-nav .btn:last-child{margin-left:auto}.st-msg{color:#b42318;min-height:20px;margin:4px 0;font-size:14px}#examStart .field input{font-size:17px;min-height:48px}";
  document.head.appendChild(css);

  function el(tag, cls, text){ var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function off(node, yes){ node.classList.toggle("st-off", !!yes); }
  function stepper(label){
    var head = el("div"), count = el("p", "st-count"), bar = el("div", "st-bar"), fill = el("i");
    bar.appendChild(fill); head.appendChild(count); head.appendChild(bar); count.setAttribute("aria-live", "polite");
    var nav = el("div", "st-nav"), back = el("button", "btn n", T.back), next = el("button", "btn", T.next), msg = el("p", "st-msg");
    back.type = next.type = "button"; msg.setAttribute("role", "alert");
    nav.appendChild(back); nav.appendChild(next);
    return {head:head, nav:nav, back:back, next:next, msg:msg, set:function(i, n){
      count.textContent = label.replace("{n}", i + 1).replace("{t}", n); fill.style.width = ((i + 1) / n * 100) + "%";
      off(back, i === 0); off(next, i === n - 1); msg.textContent = "";
    }};
  }

  /* ---- registration: name → e-mail and optional company → terms and start ---- */
  var field = function(id){ var i = $(id); return i ? i.closest(".field") : null; };
  var consents = Array.prototype.slice.call(start.querySelectorAll(".consent"));
  var warn = start.querySelector(".warn");
  var privacy = start.querySelectorAll("p.muted");
  var groups = [
    [warn, field("fname")],
    [field("fmail"), field("fcomp")],
    consents.concat([begin, $("startMsg")], Array.prototype.filter.call(privacy, function(p){ return p.id !== "startMsg"; }))
  ].map(function(g){ return g.filter(Boolean); });
  var reg = stepper(T.step), s = 0;
  start.insertBefore(reg.head, groups[0][0]);
  start.appendChild(reg.msg); start.appendChild(reg.nav);
  function showReg(i, focus){
    s = i;
    groups.forEach(function(g, k){ g.forEach(function(n){ off(n, k !== i); }); });
    reg.set(i, groups.length);
    var input = focus && groups[i][groups[i].length - 1].querySelector("input");
    if (input) input.focus();
  }
  function nextReg(){
    if (s === 0 && $("fname").value.trim().length < 3) { reg.msg.textContent = T.name; return; }
    if (s === 1 && !/^\S+@\S+\.\S+$/.test($("fmail").value.trim())) { reg.msg.textContent = T.mail; return; }
    showReg(s + 1, true);
  }
  reg.next.addEventListener("click", nextReg);
  reg.back.addEventListener("click", function(){ showReg(s - 1, true); });
  start.addEventListener("keydown", function(e){
    if (e.key === "Enter" && e.target.tagName === "INPUT" && e.target.type !== "checkbox" && s < groups.length - 1) { e.preventDefault(); nextReg(); }
  });
  start.addEventListener("input", function(){ reg.msg.textContent = ""; });
  showReg(0);

  /* ---- questions: one card per screen, submit on the last one ---- */
  var quiz = stepper(T.q), q = 0, done = false;
  form.parentNode.insertBefore(quiz.head, form);
  form.parentNode.insertBefore(quiz.msg, submit);
  form.parentNode.insertBefore(quiz.nav, submit);
  function cards(){ return form.querySelectorAll(".qcard"); }
  function showQ(i){
    var list = cards(); if (!list.length) return;
    q = Math.max(0, Math.min(list.length - 1, i));
    Array.prototype.forEach.call(list, function(c, k){ off(c, k !== q); });
    quiz.set(q, list.length);
    off(submit, q !== list.length - 1);
  }
  quiz.next.addEventListener("click", function(){
    if (!cards()[q].querySelector("input:checked")) { quiz.msg.textContent = T.pick; return; }
    showQ(q + 1); quiz.head.scrollIntoView({block:"nearest"});
  });
  quiz.back.addEventListener("click", function(){ showQ(q - 1); });
  form.addEventListener("change", function(){ quiz.msg.textContent = ""; });
  new MutationObserver(function(){
    done = false; showQ(0);
    setTimeout(function(){ form.parentNode.scrollIntoView({block:"start"}); }, 0); // after the page scrolls to top
  }).observe(form, {childList:true});
  // After marking, the page hides the submit button: show every card again for review.
  new MutationObserver(function(){
    if (!submit.hidden || done) return;
    done = true;
    Array.prototype.forEach.call(cards(), function(c){ off(c, false); });
    off(quiz.head, true); off(quiz.nav, true); off(quiz.msg, true);
  }).observe(submit, {attributes:true, attributeFilter:["hidden"]});
})();
