// The HSE KPI report page: data entry, dashboard and downloads. Everything stays in the browser.
import { LANGS, FIELDS, KPIS, PERIODS, emptyData, exampleData, defaultTargets, freshState, evaluate, monthly, words, format, fileBase } from "/ai/app/kpi-core.js?v=1";

const $ = id => document.getElementById(id), STORE = "qhse-kpi-v2", NOW = new Date().getFullYear();
const esc = v => String(v ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const read = key => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };

function load() {
  const saved = read(STORE);
  if (saved?.data) return { ...freshState(NOW), ...saved, targets: { ...defaultTargets(), ...saved.targets }, off: saved.off || [] };
  const state = freshState(NOW), old = read("hseKpi1"); // figures typed into the earlier calculator move over
  if (old?.data && !old.demo) Object.assign(state, { data: old.data, year: String(old.year || NOW), targets: { ...state.targets, ...old.targets } });
  return state;
}
const state = load();
const asked = new URLSearchParams(location.search).get("lang");
state.lang = LANGS.includes(asked) ? asked : LANGS.includes(state.lang) ? state.lang : "en";
let month = Math.min(new Date().getMonth(), 11), w = words(state.lang);
const save = () => { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch { /* storage may be blocked */ } };
const yearData = () => state.data[state.year] || (state.data[state.year] = emptyData());
const demoYears = new Set(state.demo || []);
const setDemo = on => { demoYears[on ? "add" : "delete"](state.year); state.demo = [...demoYears]; $("demo").classList.toggle("hidden", !on); };

function texts() {
  w = words(state.lang);
  document.documentElement.lang = w.lang;
  document.querySelectorAll("[data-t]").forEach(e => { e.textContent = w.t(e.dataset.t); });
  document.querySelectorAll("#qmenu .lang a").forEach(a => { const l = a.getAttribute("hreflang"); a.href = "/ai/kpi/?lang=" + l; a.classList.toggle("on", l === w.lang); });
}
function renderYears() {
  const years = [...new Set([NOW - 1, NOW, NOW + 1].map(String).concat(Object.keys(state.data), state.year))].sort();
  $("year").innerHTML = years.map(y => `<option${y === state.year ? " selected" : ""}>${y}</option>`).join("");
}
function renderMonths() {
  const d = yearData();
  $("months").innerHTML = w.months.map((m, i) => `<button type="button" data-month="${i}" class="${i === month ? "on" : Number(d.hours?.[i]) > 0 ? "has" : ""}" aria-pressed="${i === month}">${m}</button>`).join("");
}
function renderEntry() {
  const d = yearData(), groups = [];
  for (const [key, group] of FIELDS) {
    if (key === "s") groups.push({ group, keys: [] }); else groups.at(-1).keys.push(key);
  }
  $("entry").innerHTML = groups.map(g => `<p class="group">${w.t(g.group)}</p><div class="fields">${g.keys.map(k => `<label class="f"><span>${w.t("f_" + k)}</span><input type="number" inputmode="decimal" min="0" step="any" data-key="${k}" value="${esc(d[k]?.[month] ?? "")}"></label>`).join("")}</div>`).join("");
}
function renderGoals() {
  $("goals").innerHTML = `<tr><th>${w.t("use")}</th><th>${w.t("ind")}</th><th>${w.t("target")}</th></tr>` + KPIS.map(k => `<tr><td><input type="checkbox" data-use="${k.id}" aria-label="${w.t("use")}: ${w.t("k_" + k.id)}"${state.off.includes(k.id) ? "" : " checked"}></td><td>${w.t("k_" + k.id)}</td><td><span class="row" style="flex-wrap:nowrap">${k.dir === "low" ? "≤" : "≥"}<input type="number" min="0" step="any" data-goal="${k.id}" aria-label="${w.t("target")}: ${w.t("k_" + k.id)}" value="${state.targets[k.id]}"></span></td></tr>`).join("");
}

// One chart drawer for the screen and for the Word file.
function draw(canvas, kind, series, width = 560, height = 300) {
  const s = 2, g = canvas.getContext("2d"), L = 46, R = 10, T = 12, B = 54;
  canvas.width = width * s; canvas.height = height * s; g.scale(s, s);
  g.fillStyle = "#fff"; g.fillRect(0, 0, width, height); g.font = "12px Arial";
  const tops = [...Array(12).keys()].map(i => kind === "bar" ? series.reduce((a, x) => a + (x.values[i] || 0), 0) : Math.max(0, ...series.map(x => x.values[i] ?? 0)));
  // Round the scale up so the four grid lines carry readable numbers.
  const need = Math.max(kind === "bar" ? 4 : 0.5, ...tops) / 4, unit = 10 ** Math.floor(Math.log10(need));
  const max = 4 * unit * [1, 2, 2.5, 5, 10].find(n => n * unit >= need && (kind !== "bar" || Number.isInteger(n * unit)));
  const step = (width - L - R) / 12, x = i => L + step * (i + 0.5), y = v => T + (1 - v / max) * (height - T - B);
  g.textAlign = "right"; g.strokeStyle = "#e2e8ee"; g.fillStyle = "#5b6b7b"; g.lineWidth = 1;
  for (let k = 0; k <= 4; k++) { const v = max * k / 4; g.beginPath(); g.moveTo(L, y(v)); g.lineTo(width - R, y(v)); g.stroke(); g.fillText(String(Math.round(v * 100) / 100), L - 6, y(v) + 4); }
  g.textAlign = "center";
  w.months.forEach((m, i) => g.fillText(m, x(i), height - B + 18));
  if (kind === "bar") {
    const acc = Array(12).fill(0);
    for (const item of series) { g.fillStyle = item.color; item.values.forEach((v, i) => { if (v > 0) { g.fillRect(x(i) - step * 0.3, y(acc[i] + v), step * 0.6, y(acc[i]) - y(acc[i] + v)); acc[i] += v; } }); }
  } else for (const item of series) {
    g.strokeStyle = g.fillStyle = item.color; g.lineWidth = item.dash ? 1.5 : 2.5; g.setLineDash(item.dash ? [6, 5] : []);
    g.beginPath(); let open = false;
    item.values.forEach((v, i) => { if (v === null) { open = false; return; } g[open ? "lineTo" : "moveTo"](x(i), y(v)); open = true; });
    g.stroke(); g.setLineDash([]);
    if (!item.dash) item.values.forEach((v, i) => { if (v !== null) { g.beginPath(); g.arc(x(i), y(v), 4, 0, 7); g.fill(); } });
  }
  let left = L; g.textAlign = "left";
  for (const item of series) { g.fillStyle = item.color; g.fillRect(left, height - 16, 10, 10); g.fillStyle = "#14212e"; g.fillText(item.name, left + 14, height - 7); left += g.measureText(item.name).width + 30; }
}
function chartSeries(ev) {
  const m = monthly(ev.data), target = id => ev.rows.find(r => r.id === id)?.target;
  const line = (id, color) => [{ name: id.toUpperCase(), color, values: m.map(x => x[id]) }, ...(target(id) === undefined ? [] : [{ name: w.t("target"), color: "#8a94ad", dash: true, values: Array(12).fill(target(id)) }])];
  const short = k => ({ fat: w.t("f_fat"), lti: "LTI", mtc: "MTC/RWC", fa: "FA" })[k];
  return [["cLtifr", "chLtifr", "line", line("ltifr", "#257de0")], ["cTrir", "chTrir", "line", line("trir", "#f47230")],
    ["cInc", "chInc", "bar", [["fat", "#14213d"], ["lti", "#d93a3f"], ["mtc", "#f47230"], ["fa", "#257de0"]].map(([k, color]) => ({ name: short(k), color, values: m.map(x => x[k]) }))]];
}

const ICON = { good: "✔", warn: "▲", crit: "✖", na: "•" };
const chip = (s, label) => `<span class="chip ${s}">${ICON[s]} ${esc(label)}</span>`;
function renderResult() {
  const ev = evaluate(state), fmt = (v, d) => format(v, d, w.lang), sign = r => r.k.dir === "low" ? "≤" : "≥";
  $("periods").innerHTML = PERIODS.map(p => `<button type="button" data-period="${p}" class="${p === state.period ? "on" : ""}" aria-pressed="${p === state.period}">${p === "year" ? w.t("whole") : p.toUpperCase()}</button>`).join("") + `<span class="muted">${w.t("monthsUsed")}: ${ev.sums.n}</span>`;
  $("fatal").classList.toggle("hidden", !ev.fatal);
  $("arc").style.stroke = { good: "var(--good)", warn: "var(--warn)", crit: "var(--crit)", na: "#e2e8ee" }[ev.level];
  $("arc").setAttribute("stroke-dasharray", `${(ev.score || 0) / 100 * 251.3} 252`);
  $("score").textContent = ev.score ?? "–";
  $("level").textContent = ev.score === null && !ev.fatal ? w.t("noData") : w.t("lvl_" + ev.level);
  $("counts").innerHTML = ["good", "warn", "crit"].map(s => chip(s, `${w.t("s_" + s)}: ${ev.count[s]}`)).join("");
  $("tiles").innerHTML = ev.rows.map(r => `<div class="tile ${r.status}"><div class="nm">${w.t("k_" + r.id)}</div><div class="v">${fmt(r.value, r.k.d)}</div><div class="tg">${w.t("target")}: ${sign(r)} ${fmt(r.target, r.k.d)}</div>${chip(r.status, w.t("s_" + r.status))}</div>`).join("");
  $("todo").innerHTML = ev.todo.length ? `<ul class="todo">${ev.todo.map(r => `<li class="${r.status}"><b>${w.t("k_" + r.id)}</b><br>${w.t("a_" + r.id)}</li>`).join("")}</ul>` : `<p>${w.t(ev.score === null ? "noData" : "todoNone")}</p>`;
  $("table").innerHTML = `<tr><th>${w.t("ind")}</th><th>${w.t("value")}</th><th>${w.t("target")}</th><th>${w.t("status")}</th></tr>` + ev.rows.map(r => `<tr><td>${w.t("k_" + r.id)}</td><td><b>${fmt(r.value, r.k.d)}</b></td><td>${sign(r)} ${fmt(r.target, r.k.d)}</td><td>${chip(r.status, w.t("s_" + r.status))}</td></tr>`).join("");
  for (const [id, title, kind, series] of chartSeries(ev)) { draw($(id), kind, series); $(id).setAttribute("aria-label", w.t(title)); }
}
function renderAll() { texts(); renderYears(); $("company").value = state.company; $("demo").classList.toggle("hidden", !demoYears.has(state.year)); renderMonths(); renderEntry(); renderGoals(); renderResult(); }

function saveFile(blob, name) {
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
const png = canvas => new Promise(done => canvas.toBlob(async b => done(new Uint8Array(await b.arrayBuffer())), "image/png"));
async function download(type) {
  if (!evaluate(state).sums.n) { $("msg").textContent = w.t("needData"); return; }
  $("xlsx").disabled = $("docx").disabled = true; $("msg").textContent = w.t("building");
  try {
    const kit = await import("/ai/app/kpi-export.js?v=1");
    if (type === "xlsx") {
      const [e, z] = await Promise.all([import("https://esm.sh/exceljs@4.4.0"), import("https://esm.sh/pizzip@3.1.7")]);
      const bytes = await kit.buildKpiXlsx(e.default || e, z.default || z, state);
      saveFile(new Blob([bytes], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), fileBase(state) + ".xlsx");
    } else {
      const lib = await import("https://esm.sh/docx@9.5.1"), images = [];
      for (const [, title, kind, series] of chartSeries(evaluate(state))) {
        const canvas = document.createElement("canvas"); draw(canvas, kind, series);
        images.push({ title: w.t(title), data: await png(canvas), width: 600, height: 321 });
      }
      saveFile(await lib.Packer.toBlob(kit.buildKpiDocx(lib, state, images)), fileBase(state) + ".docx");
    }
    $("msg").textContent = w.t("done");
  } catch (error) { console.error(error); $("msg").textContent = w.t("failed"); }
  $("xlsx").disabled = $("docx").disabled = false;
}

document.addEventListener("click", event => {
  const b = event.target.closest("button");
  if (!b) return;
  if (b.dataset.month) { month = Number(b.dataset.month); renderMonths(); renderEntry(); }
  else if (b.dataset.period) { state.period = b.dataset.period; save(); renderResult(); }
  else if (b.id === "example") {
    const d = yearData(), typed = !demoYears.has(state.year) && Object.values(d).some(list => list.some(v => v !== null));
    if (typed && !confirm(w.t("clearAsk"))) return;
    state.data[state.year] = exampleData(); setDemo(true); save(); renderMonths(); renderEntry(); renderResult();
  } else if (b.id === "clear") {
    if (!confirm(w.t("clearAsk"))) return;
    state.data[state.year] = emptyData(); setDemo(false); save(); renderMonths(); renderEntry(); renderResult();
  } else if (b.id === "xlsx" || b.id === "docx") download(b.id);
});
document.addEventListener("input", event => {
  const e = event.target, value = e.value === "" || Number(e.value) < 0 ? null : Number(e.value);
  if (e.dataset.key) { const d = yearData(); (d[e.dataset.key] ||= Array(12).fill(null))[month] = value; }
  else if (e.dataset.goal) { if (value === null) return; state.targets[e.dataset.goal] = value; }
  else if (e.dataset.use) state.off = e.checked ? state.off.filter(id => id !== e.dataset.use) : [...state.off, e.dataset.use];
  else if (e.id === "company") state.company = e.value;
  else return;
  save(); renderResult();
});
$("entry").addEventListener("change", renderMonths);
$("year").onchange = e => { state.year = e.target.value; save(); renderAll(); };
renderAll();
