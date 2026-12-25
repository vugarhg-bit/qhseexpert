// Helpers of the studio form: search in the types of work, the document library, and filling the form from a saved document.
import { rankWorks } from "../../functions/api/ai/work-match.js?v=1";
const low = s => String(s || "").toLowerCase().replace(/ё/g, "е"), words = s => low(s).split(/[^\p{L}\p{N}]+/u).filter(x => x.length > 1);
const list = s => String(s || "").split(/\s*;\s*/).filter(Boolean);

// ---- search in the types of work ----
// works: [{ id, name, group, task }]. English names first, then the keywords of the server check (English, Russian, Azerbaijani).
export function findWorks(works, text, max = 8) {
  const w = words(text); if (!w.length) return [];
  const score = x => { const n = low(x.name), rest = low([x.task, x.group, String(x.id).replace(/_/g, " ")].join(" ")); let s = 0; for (const t of w) { const at = new RegExp("(^|[^\\p{L}\\p{N}])" + t, "u"); if (at.test(n)) s += 10; else if (n.includes(t)) s += 4; else if (at.test(rest)) s += 3; else return 0; } return s; };
  const out = works.map(x => [x, score(x)]).filter(x => x[1]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
  for (const r of rankWorks(text)) { const x = works.find(y => y.id === r.id); if (x && !out.includes(x)) out.push(x); }
  return out.slice(0, max);
}
export function initWorkSearch(input, host, { works, choose, added }) {
  const note = document.createElement("div"), box = document.createElement("div"); note.className = "file-note"; note.setAttribute("role", "status"); box.className = "work-found"; host.append(note, box);
  const pick = x => { choose(x); input.value = ""; box.replaceChildren(); note.textContent = (added ? "Added: " : "Chosen: ") + x.name; };
  const show = () => {
    const l = findWorks(works(), input.value); box.replaceChildren(...l.map(x => { const b = document.createElement("button"); b.type = "button"; b.className = "secondary"; b.textContent = x.name; b.onclick = () => { pick(x); input.focus(); }; return b; }));
    note.textContent = !words(input.value).length ? "" : l.length ? "Tap the work that fits:" : added ? "Not in our list. Try another word." : "Not in our list. Choose “Other work” below and describe it yourself.";
  };
  input.oninput = show;
  input.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); const l = findWorks(works(), input.value); if (l.length) pick(l[0]); } else if (e.key === "Escape") { input.value = ""; show(); } };
}

// ---- document library ----
export const TYPE_LABEL = { risk_assessment: "Risk Assessment / JSA", method_statement: "Method Statement", document_control: "Document Control Register", iso_audit: "ISO Compliance Assistant", document_review: "Document Review", toolbox_talk: "Toolbox Talk", incident_report: "Incident Report", legal_register: "Legal Register", gap_analysis: "Gap Analysis", training_matrix: "Training Matrix", hse_plan: "HSE Plan", emergency_plan: "Emergency Response Plan" };
export const matchDoc = (d, text, type) => { if (type && d.document_type !== type) return false; const t = low([d.title, TYPE_LABEL[d.document_type], d.intake?.project, d.intake?.location, d.intake?.task].join(" ")); return words(text).every(w => t.includes(w)); };
// api: request function; open(doc): show a document; status(doc): text; removed(id): the open document was deleted.
export function initLibrary(host, { api, org, open, status, removed }) {
  host.innerHTML = `<div data-l="tools" class="hidden"><input type="search" data-l="find" placeholder="Find: title, site, project" aria-label="Find a document"><select data-l="type" aria-label="Kind of document"></select></div><div data-l="list"></div><div data-l="msg" class="small" role="status"></div><button type="button" class="linkbtn hidden" data-l="bin"></button>`;
  const q = n => host.querySelector(`[data-l="${n}"]`), find = q("find"), type = q("type"), box = q("list"), msg = q("msg"), bin = q("bin"); let docs = [], gone = 0, canDelete = false, inBin = false, armed = null, full = false;
  const say = (t, undo) => { msg.textContent = t; if (undo) { const b = document.createElement("button"); b.type = "button"; b.className = "linkbtn"; b.textContent = "Undo"; b.onclick = undo; msg.append(" ", b); } };
  const act = async (action, d, done) => { try { await api("/api/ai/documents", { method: "POST", body: JSON.stringify({ action, document_id: d.id }) }); await load(); done?.(); } catch (e) { say(e.message); } };
  const item = d => {
    const row = document.createElement("div"), main = document.createElement("button"), b = document.createElement("b"), s = document.createElement("small"), x = document.createElement("button"); row.className = "docitem"; main.type = x.type = "button"; main.className = "doc-open"; x.className = "doc-del";
    b.textContent = d.title; s.textContent = (TYPE_LABEL[d.document_type] || d.document_type) + " · " + status(d) + " · " + String(d.updated_at || "").slice(0, 10); main.append(b, s); row.append(main); if (canDelete || inBin) row.append(x);
    if (inBin) { main.disabled = true; x.textContent = "Restore"; x.onclick = () => act("restore", d, () => say("Restored: " + d.title)); const f = document.createElement("button"); f.type = "button"; f.className = "doc-del red"; f.textContent = armed === d.id ? "Tap again: delete forever" : "Delete forever"; f.onclick = () => { if (armed !== d.id) { armed = d.id; draw(); return; } armed = null; act("delete_forever", d, () => say("Deleted forever.")); }; row.append(f); }
    else { main.onclick = async () => { try { main.disabled = true; say(""); await open(d); } catch (e) { say(e.message); } finally { main.disabled = false; } }; x.textContent = "Delete"; x.setAttribute("aria-label", "Delete " + d.title); x.onclick = () => act("delete", d, () => { removed(d.id); say("Deleted: " + d.title + ".", () => act("restore", d, () => say("Restored: " + d.title))); }); }
    return row;
  };
  const draw = () => {
    const kinds = [...new Set(docs.map(d => d.document_type))], keep = type.value; type.replaceChildren(new Option("All kinds", ""), ...kinds.map(k => new Option(TYPE_LABEL[k] || k, k))); type.value = kinds.includes(keep) ? keep : "";
    q("tools").classList.toggle("hidden", docs.length < 5); if (docs.length < 5) { find.value = ""; type.value = ""; }
    const l = docs.filter(d => matchDoc(d, find.value, type.value)); const cut = !full && l.length > 10 ? l.slice(0, 8) : l; box.replaceChildren(...cut.map(item)); if (cut.length < l.length) { const a = document.createElement("button"); a.type = "button"; a.className = "linkbtn"; a.textContent = "Show all (" + l.length + ")"; a.onclick = () => { full = true; draw(); }; box.append(a); }
    if (!l.length) box.textContent = docs.length ? "Nothing found." : inBin ? "No deleted documents." : "No documents yet.";
    bin.classList.toggle("hidden", !gone && !inBin); bin.textContent = inBin ? "Back to my documents" : "Deleted documents (" + gone + ")";
  };
  const load = async () => { const o = org(); if (!o) { docs = []; gone = 0; inBin = false; draw(); return 0; } const d = await api("/api/ai/documents?list=1&organization_id=" + encodeURIComponent(o) + (inBin ? "&deleted=1" : "")); docs = d.documents || []; canDelete = !!d.can_delete; gone = inBin ? docs.length : Number(d.deleted || 0); draw(); return docs.length; };
  find.oninput = draw; type.onchange = draw; bin.onclick = async () => { inBin = !inBin; armed = null; say(""); try { await load(); } catch (e) { say(e.message); } };
  return { load: async reset => { if (reset) { inBin = false; armed = null; say(""); find.value = ""; } try { return await load(); } catch (e) { box.textContent = e.message; return 0; } } };
}

// ---- the form gets the choices of a saved document back ----
const fire = e => { e.dispatchEvent(new Event("input", { bubbles: true })); e.dispatchEvent(new Event("change", { bubbles: true })); };
const put = (e, v) => { if (!e || v === undefined || v === null) return; if (e.tagName === "SELECT" && ![...e.options].some(o => o.value === String(v))) return; e.value = v; fire(e); };
const ticks = (root, sel, on) => root.querySelectorAll(sel).forEach(e => { const want = on.includes(e.value); if (e.checked !== want) { e.checked = want; fire(e); } });
// "Deck 2 (offshore platform)" was made from the site and the place in the list.
export function splitPlace(location, places) { const t = String(location || ""); for (const p of places) { const s = p.replace(/\s*\/.*$/, "").toLowerCase(); if (t === p) return [ "", p ]; if (t.toLowerCase().endsWith(" (" + s + ")")) return [t.slice(0, -(s.length + 3)), p]; } return [t, ""]; }
// Ticked values go back to the ticks, the rest stays as text.
export function splitTicks(text, values) { const l = list(text); return [l.filter(x => values.includes(x)), l.filter(x => !values.includes(x)).join("; ")]; }
export function restoreWork(root, i, { nameOf }) {
  const f = n => root.querySelector(`[data-field="${n}"]`), set = (n, v) => put(f(n), v || ""), work = root.querySelector("#qp-work"), name = nameOf(i.library_id) || [...work.options].map(o => o.value).find(v => /^Other/.test(v));
  if (name && [...work.options].some(o => o.value === name)) { work.value = name; work.onchange?.(); }
  const place = root.querySelector("#qp-place"), [site, p] = splitPlace(i.location, [...place.options].map(o => o.textContent).filter(t => t && !/^(Select|Other)/.test(t))); place.value = p; place.onchange?.(); set("location", site);
  for (const g of ["conditions", "permits", "emergency"]) { const [on, rest] = splitTicks(i[g], [...root.querySelectorAll(`[data-chip="${g}"]`)].map(e => e.value)); ticks(root, `[data-chip="${g}"]`, on); set(g, rest); }
  const crew = /^a crew of ([^;]+)(?:; )?(.*)$/s.exec(i.people || ""), sel = root.querySelector("#qp-crew"); sel.value = crew && [...sel.options].some(o => o.value === crew[1]) ? crew[1] : ""; set("people", crew ? crew[2] : i.people);
  const m = String(i.risk_matrix || ""), own = m && !/^(Standard 5x5|Simple 3x3)/.test(m); root.querySelector("#qp-matrix").value = own ? "own" : /^Simple 3x3/.test(m) ? "std3" : "std5"; set("risk_matrix", own ? m : "");
  for (const n of ["task", "project", "equipment", "document_no", "start_date"]) set(n, i[n]); set("work_steps", list(i.work_steps).join("\n"));
  const v = Object.fromEntries(String(i.job_values || "").split(" || ").filter(Boolean).map(x => [x.slice(0, x.indexOf(": ")), x.slice(x.indexOf(": ") + 2)])); root.querySelectorAll("#ms-values [data-ms]").forEach(e => { e.value = v[e.dataset.ms] || ""; });
}
export function restoreFields(root, i) { root.querySelectorAll("[data-field]").forEach(e => { const k = e.dataset.field; if (typeof i[k] === "string") put(e, ["register_rows", "au_questions"].includes(k) ? list(i[k]).join("\n") : i[k]); }); }
export function restoreRegister(root, i) {
  put(root.querySelector("#dc-pack"), i.library_id || ""); if (i.dc_disciplines) ticks(root, '[data-dc="disc"]', list(i.dc_disciplines)); put(root.querySelector("#dc-size"), i.dc_size);
  for (const k of ["start", "mobilisation", "testing", "handover"]) put(root.querySelector("#dc-date-" + k), i["dc_date_" + k] || ""); put(root.querySelector("#dc-review-days"), i.dc_review_days || "");
  ticks(root, '[data-dc="party"]', list(i.dc_parties)); ticks(root, '[data-dc="exch"]', list(i.dc_exchange));
  root.querySelectorAll("[data-dcrule]").forEach(e => { const v = i[e.dataset.dcrule] || ""; e.value = [...e.options].some(o => o.value === v) ? v : "own"; fire(e); });
  restoreFields(root, i); put(root.querySelector("#dc-num"), i.document_numbering ? "own" : "std"); put(root.querySelector("#dc-rev"), i.revision_scheme ? "own" : "std");
}
export function restoreAudit(root, i) {
  ticks(root, '[data-au="std"]', list(i.au_standards)); put(root.querySelector("#au-profile"), i.library_id || ""); if (i.au_areas) ticks(root, '[data-au="area"]', list(i.au_areas)); put(root.querySelector("#au-edition"), i.au_edition || "current"); put(root.querySelector("#au-employees"), i.au_employees || ""); put(root.querySelector("#au-date"), i.au_date || "");
  put(root.querySelector("#au-known"), i.au_docs_known || ""); if (i.au_docs_known === "yes") ticks(root, '[data-au="doc"]', list(i.au_docs)); if (i.au_target) { put(root.querySelector("#au-when"), "date"); put(root.querySelector("#au-target"), i.au_target); } else put(root.querySelector("#au-when"), "");
  if (i.au_answers) { const a = Object.fromEntries(list(i.au_answers).map(x => x.split("="))); root.querySelectorAll("#as-answers select").forEach(s => put(s, a[s.dataset.k] || "unsure")); ticks(root, '[data-as="sig"]', list(i.au_signals)); ticks(root, '[data-as="prob"]', list(i.au_problems)); put(root.querySelector("#as-goal"), i.au_goal); for (const k of ["lead", "sites", "shifts"]) put(root.querySelector("#as-" + k), i["au_" + k]); put(root.querySelector("#as-cert"), i.au_certificate || ""); }
  restoreFields(root, i);
}
export function restoreTalk(root, i) {
  const q = s => root.querySelector(s), kind = i.tb_own_topic ? "own" : i.tb_topic ? "topic" : "work"; q("#tb-find").value = ""; put(q("#tb-kind"), kind); put(q("#tb-" + kind), kind === "own" ? i.tb_own_topic : kind === "topic" ? i.tb_topic : i.library_id);
  for (const k of ["reason", "minutes", "crew", "language"]) put(q("#tb-" + k), i["tb_" + k]); put(q("#tb-event"), i.tb_event || ""); put(q("#tb-notes"), i.tb_notes || ""); put(q("#tb-project"), i.project || ""); put(q("#tb-site"), i.location || ""); ticks(root, '[data-tb="focus"]', list(i.tb_focus)); ticks(root, '[data-tb="today"]', list(i.tb_today));
}
