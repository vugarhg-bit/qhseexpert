const fs = require("fs"), path = require("path");
const [root, s] = process.argv.slice(2);
const rd = p => fs.readFileSync(path.join(root, p), "utf8").replace(/\r\n/g, "\n"), wr = (p, t) => fs.writeFileSync(path.join(root, p), t);
const must = (t, a, b) => { if (!t.includes(a)) throw new Error("not found: " + a.slice(0, 70)); return t.split(a).join(b); };

// 1. bring back the removed vacancies that are still open
const open = JSON.parse(fs.readFileSync(s + "/open.json", "utf8")).filter(o => o[1] === "open" && !/busy\.az/.test(o[2])).map(o => o[0]);
const before = fs.readFileSync(s + "/home.before.js", "utf8").split(/\r?\n/);
const back = before.filter(l => open.some(id => l.trim().startsWith('{"id":"' + id + '"'))).map(x => x.replace(/,\s*$/, ""));
if (back.length !== open.length) throw new Error("lines " + back.length + " of " + open.length);
const posted = l => (/"posted":"([\d-]+)"/.exec(l) || [])[1] || "";
const files = {};
for (const f of ["assets/home.js", "assets/home-az.js", "assets/home-ru.js"]) {
  const L = rd(f).split("\n");
  const a = L.findIndex(l => l.startsWith("const JOBS = [")); let z = a + 1; while (!L[z].startsWith("];")) z++;
  const rows = L.slice(a + 1, z).map(l => l.replace(/,\s*$/, ""));
  for (const l of back) { const i = rows.findIndex(r => posted(r) < posted(l)); rows.splice(i < 0 ? rows.length : i, 0, l); }
  L.splice(a + 1, z - a - 1, ...rows.map((r, i) => r + (i < rows.length - 1 ? "," : "")));
  wr(f, must(L.join("\n"), "newest first, max 200.", "newest first, max 500."));
  console.log(f, "vacancies", rows.length);
}

// 2. numbered pages instead of "Show more"
let u = rd("assets/vacancies-ui.js");
u = must(u, '  "use strict";\n  var box = document.getElementById("vacancies"), search = document.getElementById("jobq");\n  if (!box || !search) return;\n',
`  "use strict";
  var STEP = 20;
  // How many pages a list needs, and which page numbers to show: first, last and two on each side.
  function pageCount(found) { return Math.max(1, Math.ceil(found / STEP)); }
  function pageList(current, total) {
    var out = [], last = 0;
    for (var n = 1; n <= total; n++) {
      if (n !== 1 && n !== total && Math.abs(n - current) > 2) continue;
      if (n - last > 1) out.push(0); // 0 = the dots
      out.push(n); last = n;
    }
    return out;
  }
  if (typeof module !== "undefined") { module.exports = { STEP: STEP, pageCount: pageCount, pageList: pageList }; return; }
  // The main list has a search field; a country page has only the cards.
  var search = document.getElementById("jobq"), first = document.querySelector(".jl");
  var box = document.getElementById("vacancies") || (first && first.parentNode);
  if (!box) return;
`);
u = must(u, "  var STEP = 20, limit = STEP;\n", "  var page = 1;\n");
u = must(u, "  cards.forEach(function (c) {\n    var row", "  if (search) cards.forEach(function (c) {\n    var row");
const a = u.indexOf("  bar.appendChild(country);"), z = u.indexOf("  function show() {");
if (a < 0 || z < a) throw new Error("layout of vacancies-ui.js changed");
u = u.slice(0, a) + `  bar.appendChild(country); bar.appendChild(field); bar.appendChild(date);
  var count = document.createElement("p"); count.className = "meta jcount"; count.setAttribute("role", "status");
  var lists = box.querySelectorAll(".jl");
  if (search) { search.parentNode.insertBefore(bar, search.nextSibling); bar.parentNode.insertBefore(count, bar.nextSibling); }
  else if (lists.length) lists[0].parentNode.insertBefore(count, lists[0]);
  var pager = document.createElement("nav"); pager.className = "jpages";
  if (lists.length) lists[lists.length - 1].parentNode.insertBefore(pager, lists[lists.length - 1].nextSibling);

  function turn(n) { page = n; show(); (search || count).scrollIntoView(); }
  function button(text, label, n, off) {
    var b = document.createElement("button"); b.type = "button"; b.textContent = text; b.setAttribute("aria-label", label);
    if (off) b.disabled = true; else b.addEventListener("click", function () { turn(n); });
    if (text === String(page)) b.setAttribute("aria-current", "page");
    pager.appendChild(b);
  }
  function draw(total) {
    pager.textContent = "";
    pager.style.display = total > 1 ? "" : "none";
    button("\\u2039", W.prev, page - 1, page === 1);
    pageList(page, total).forEach(function (n) {
      if (n) return button(String(n), W.page + " " + n, n, false);
      var dots = document.createElement("span"); dots.textContent = "\\u2026"; pager.appendChild(dots);
    });
    button("\\u203a", W.next, page + 1, page === total);
  }

` + u.slice(z);
u = must(u, "var q = search.value.trim().toLowerCase(),", 'var q = search ? search.value.trim().toLowerCase() : "",');
const s1 = u.indexOf("    cards.forEach(function (c) {\n      var on"), s2 = u.indexOf("    [].forEach.call(lists", s1);
const cond = /var on = ([^\n]*);\n/.exec(u.slice(s1, s2));
if (s1 < 0 || s2 < 0 || !cond) throw new Error("show() changed");
u = u.slice(0, s1) + "    var hits = cards.filter(function (c) {\n      return " + cond[1] + `;
    });
    var total = pageCount(hits.length);
    found = hits.length; page = Math.min(page, total);
    cards.forEach(function (c) { c.el.style.display = "none"; });
    hits.slice((page - 1) * STEP, page * STEP).forEach(function (c) { c.el.style.display = ""; });
` + u.slice(s2);
u = must(u, '    more.style.display = found > limit ? "" : "none";\n', "    draw(total);\n");
const e1 = u.indexOf("  [search, country, field, date].forEach"), e2 = u.indexOf("  var style = document.createElement");
u = u.slice(0, e1) + `  [search, country, field, date].forEach(function (x) {
    if (x) x.addEventListener(x === search ? "input" : "change", function () { page = 1; show(); });
  });
` + u.slice(e2);
u = must(u, ".jmore{display:flex;margin:0 auto 12px}", ".jpages{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:6px;margin:4px 0 14px}.jpages button{min-width:44px;height:44px;border:1px solid var(--line);border-radius:12px;background:#fff;color:#0B0C0E;font:700 14px Manrope,sans-serif;cursor:pointer}.jpages button[aria-current]{background:#0B0C0E;color:#fff}.jpages button:disabled{opacity:.35;cursor:default}");
u = must(u, 'more: "Show more",', 'page: "Page", prev: "Previous page", next: "Next page",');
u = must(u, 'more: "Daha çox göstər",', 'page: "Səhifə", prev: "Əvvəlki səhifə", next: "Növbəti səhifə",');
u = must(u, 'more: "Показать ещё",', 'page: "Страница", prev: "Предыдущая страница", next: "Следующая страница",');
u = must(u, '// "For Candidates": filters, 20 vacancies at a time,', '// "For Candidates" and the country pages: filters, numbered pages of 20 vacancies,');
wr("assets/vacancies-ui.js", u);

// 3. country pages get the same pages
let c = rd("tools/countries.js");
c = must(c, "+ note + modal : ", "+ note + modal + '<script src=\"/assets/vacancies-ui.js\" defer></script>' : ");
wr("tools/countries.js", c);

// 4. the instruction of the jobs agent and the automatic check
let m = rd("tools/agents/jobs.md");
m = must(m, "Keep max 200.", "Keep max 500 (owner, 2027-01-02; before it was two hundred).");
m = must(m, "Keep max 200 in total", "Keep max 500 in total");
m = must(m, "`node tools/build-pages.js`, commit", "`node tools/build-pages.js`, `node --test tools/vacancy-pages.test.mjs` (limit and pages), commit");
wr("tools/agents/jobs.md", m);
