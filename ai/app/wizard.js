/* Step-by-step intake: one question on screen, Back / Next, Generate on the last step.
   It only hides and shows the existing form; the form logic and the data stay as they are. */
const $ = id => document.getElementById(id);
const intake = $("intake"), format = $("format-field"), actions = $("generate").parentElement;
const panel = document.querySelector(".template-panel");
const forms = [...intake.querySelectorAll(':scope > [id$="-intake"]')]; // one per document type
const roots = [format, ...forms, panel];

const style = document.createElement("style");
style.textContent = ".wz-off{display:none!important}.wz-head{margin:14px 0 4px}.wz-count{font-weight:700;color:#c7d5e3}.wz-bar{height:6px;border-radius:6px;background:#1a3048;overflow:hidden;margin-top:6px}.wz-bar i{display:block;height:100%;background:var(--green)}.wz-nav{display:flex;gap:10px;margin:16px 0}.wz-nav button{min-height:48px;min-width:120px}.wz-nav .primary{margin-left:auto}.wz-msg{color:#ffb4b4;min-height:18px}.wz-end{font-size:16px;margin:16px 0}#intake .wz-step label,#format-field label{font-size:15px}#intake .wz-step input:not([type=checkbox]):not([type=radio]),#intake .wz-step select,#format-field select{min-height:48px;font-size:16px}";
document.head.append(style);

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const head = el("div", "wz-head"), count = el("div", "wz-count"), bar = el("div", "wz-bar"), fill = el("i");
bar.append(fill); head.append(count, bar); count.setAttribute("aria-live", "polite");
const note = el("p", "wz-end", "Optional details: fill in what you know, or press “Next”.");
const end = el("p", "wz-end", "All steps are filled. Check with “Back” if needed, then press the button below.");
const msg = el("div", "wz-msg"), nav = el("div", "wz-nav"), back = el("button", "secondary", "← Back"), next = el("button", "primary", "Next →");
msg.setAttribute("role", "alert"); back.type = next.type = "button"; nav.append(back, next);
head.append(note);
format.before(head);
actions.before(end, msg, nav);

let index = 0, current = null, type = "";
const gone = node => !!node.closest(".hidden,[hidden]") || node.style.display === "none";
// A form can group two or three short questions on one screen with data-step.
const isUnit = node => (node.matches("[data-step]") && [...node.querySelectorAll("input,select,textarea")].some(i => !gone(i))) || node.matches(".field,.chips,details.pick,.filebtn,input,select,textarea") &&
  (node.matches("input,select,textarea") || !!node.querySelector("input,select,textarea,button"));
const hasUnit = node => !!node.querySelector(".field input,.field select,.field textarea,.field button,.chips input,input,select,textarea");

// Flat list of steps: each holds its question and the headings or notes written above it.
function collect() {
  const steps = []; let lead = [];
  const walk = node => {
    if (gone(node) || node.tagName === "STYLE") return;
    if (node === panel || isUnit(node)) { steps.push({ key: node, parts: [...lead, node] }); lead = []; return; }
    if (node.tagName !== "SUMMARY" && node.children.length && hasUnit(node)) [...node.children].forEach(walk);
    else lead.push(node);
  };
  roots.forEach(walk);
  if (lead.length && steps.length) steps.at(-1).parts.push(...lead);
  // The search box and the list it filters belong to one step.
  const find = steps.findIndex(s => s.key.id === "qp-find-field");
  if (find >= 0 && steps[find + 1]) steps.splice(find, 2, { key: steps[find].key, parts: [...steps[find].parts, ...steps[find + 1].parts] });
  return joinOptional(steps);
}

// Optional: marked so, kept under “More details”, or a free text field without the required star.
function optional(step) {
  const node = step.key;
  if (node.matches("[data-step]")) return false;
  if (node === panel || node.closest("details.more,#ms-data")) return true;
  const label = node.querySelector("label")?.textContent || "";
  if (label.trim().endsWith("*") || node.id === "qp-find-field") return false;
  return label.includes("(optional") || !!node.querySelector("textarea,input:not([type]),input[type=text],input[type=date]");
}
// All optional fields are filled on one screen, the last one.
function joinOptional(steps) {
  const extra = steps.filter(optional);
  if (extra.length < 2) return steps;
  return [...steps.filter(s => !extra.includes(s)), { key: extra[0].key, extra: true, parts: extra.flatMap(s => s.parts) }];
}

function paint(node, parts) {
  if (parts.includes(node)) { show(node, true); node.querySelectorAll(".wz-off").forEach(x => x.classList.remove("wz-off")); return; }
  const inside = parts.some(p => node.contains(p));
  show(node, inside);
  if (inside) { if (node.tagName === "DETAILS") node.open = true; [...node.children].forEach(c => paint(c, parts)); }
}
function show(node, yes) { node.classList.toggle("wz-off", !yes); }

function render() {
  observer.disconnect();
  const active = document.querySelector("[data-type].active")?.dataset.type || "";
  if (active !== type) { type = active; index = 0; current = null; }
  // Forms that have no questions at the moment (for example a locked Pro service) stay as they are.
  const form = forms.some(c => !gone(c) && c.querySelector("input,select,textarea") && [...c.querySelectorAll("input,select,textarea")].some(i => !gone(i)));
  const steps = form ? collect() : [];
  const at = current ? steps.findIndex(s => s.key === current) : -1;
  index = at >= 0 ? at : Math.min(index, steps.length);
  const last = index >= steps.length, parts = last ? [] : steps[index].parts;
  current = last ? null : steps[index].key;
  if (steps.length) roots.forEach(r => { if (!gone(r)) paint(r, parts); });
  else roots.forEach(r => { r.classList.remove("wz-off"); r.querySelectorAll(".wz-off").forEach(x => x.classList.remove("wz-off")); });
  document.querySelectorAll(".wz-step").forEach(x => x.classList.remove("wz-step"));
  parts.forEach(x => x.classList.add("wz-step"));
  show(note, !last && !!steps[index].extra);
  [head, nav].forEach(n => show(n, !!steps.length));
  show(end, !!steps.length && last);
  show($("generate"), !steps.length || last);
  show(next, !last); back.disabled = index === 0;
  if (steps.length) {
    count.textContent = last ? "Ready" : "Step " + (index + 1) + " of " + steps.length;
    fill.style.width = (last ? 100 : (index + 1) / (steps.length + 1) * 100) + "%";
  }
  observe();
  return steps;
}

const observer = new MutationObserver(() => render());
function observe() {
  [format, intake].forEach(r => observer.observe(r, { subtree: true, childList: true, attributes: true, attributeFilter: ["class", "hidden", "style"] }));
}

function missing() {
  if (!current) return null;
  return [...current.querySelectorAll("input,select,textarea")].find(i => {
    const label = i.closest(".field")?.querySelector("label")?.textContent.trim() || "";
    return !gone(i) && label.endsWith("*") && i.type !== "checkbox" && !i.value.trim();
  });
}
function move(by) {
  msg.textContent = "";
  if (by > 0) { const need = missing(); if (need) { msg.textContent = "Please fill this field to continue."; need.focus(); return; } }
  render(); index = Math.max(0, index + by); current = null; render();
  head.scrollIntoView({ block: "start" });
}
next.onclick = () => move(1);
back.onclick = () => move(-1);
intake.addEventListener("input", () => { msg.textContent = ""; });
intake.addEventListener("keydown", e => {
  if (e.key === "Enter" && e.target.tagName === "INPUT" && !["checkbox", "radio", "search", "file"].includes(e.target.type) && current) { e.preventDefault(); move(1); }
});
// A new document type, an example, a cleared or reopened form starts again from the first step.
function restart() { index = 0; current = null; msg.textContent = ""; render(); }
document.addEventListener("click", e => { if (e.target.closest("[data-type],[data-section],#clear,#example,.doc-open")) setTimeout(restart, 0); });
render();
