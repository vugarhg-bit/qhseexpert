/* Opens and closes the site menu (markup is written by tools/menu.py). */
(function () {
  var m = document.getElementById("qmenu");
  if (!m) return;
  if (m.querySelector("[data-l10n]")) {
    var say = function () {
      var i = Math.max(0, ["en", "az", "ru"].indexOf(document.documentElement.lang));
      m.querySelectorAll("[data-l10n]").forEach(function (el) { el.textContent = el.getAttribute("data-l10n").split("|")[i]; });
      m.querySelectorAll("[data-l]").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-l") === document.documentElement.lang); });
    };
    new MutationObserver(say).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    say();
  }
  // qm-fit: nothing may be cut off on the right (02.01.2027: a new menu group pushed "Client portal" off screen).
  var row = m.querySelector(".qm-r");
  function fit() {
    m.classList.remove("f1", "f2", "f3");
    if (window.innerWidth <= 1100) return;
    ["f1", "f2", "f3"].forEach(function (c) { if (row.scrollWidth > row.clientWidth + 1) m.classList.add(c); });
  }
  window.addEventListener("resize", fit);
  new MutationObserver(fit).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  if (document.fonts) document.fonts.ready.then(fit);
  window.addEventListener("load", fit);
  fit();
  var burger = m.querySelector(".qm-bg"), items = m.querySelectorAll("li");
  function close(except) {
    items.forEach(function (li) {
      if (li === except) return;
      li.classList.remove("o");
      li.firstChild.setAttribute("aria-expanded", "false");
    });
  }
  function shut() {
    close();
    m.classList.remove("m");
    burger.setAttribute("aria-expanded", "false");
  }
  burger.addEventListener("click", function () {
    burger.setAttribute("aria-expanded", String(m.classList.toggle("m")));
  });
  items.forEach(function (li) {
    li.firstChild.addEventListener("click", function () {
      close(li);
      li.classList.remove("x");
      this.setAttribute("aria-expanded", String(li.classList.toggle("o")));
    });
    li.addEventListener("mouseleave", function () { li.classList.remove("x"); });
  });
  m.addEventListener("click", function (e) {
    var a = e.target.closest(".qm-d a");
    if (!a) return;
    a.closest("li").classList.add("x");
    a.blur();
    shut();
  });
  document.addEventListener("click", function (e) { if (!m.contains(e.target)) shut(); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { shut(); if (document.activeElement && m.contains(document.activeElement)) document.activeElement.blur(); }
  });
})();
