// Training and competence matrix: form, Word and PDF export.
import { buildLegalDocx, buildLegalPdf } from "./legal.js?v=2";
import { readFile } from "./review.js?v=6";

// Reads names and positions out of a staff list or organisation chart (text of a Word, Excel, PDF or text file).
const ROLE = /manager|supervisor|foreman|engineer|officer|director|operator|driver|welder|fitter|electrician|technician|scaffolder|rigger|helper|labou?rer|inspector|coordinator|assistant|accountant|specialist|mechanic|painter|carpenter|mason|pipefitter|storekeeper|nurse|medic|guard|cleaner|superintendent|lead|chief|head of|менеджер|директор|инженер|мастер|прораб|начальник|руководител|специалист|водител|сварщик|электрик|монтажник|слесарь|оператор|машинист|стропаль|рабочий|бухгалтер|кладовщик|охранник|уборщ|помощник|инспектор|mudir|muhendis|mühəndis|müdir|usta|fəhlə|sürücü|operator|qaynaqçı|elektrik|mütəxəssis|rəis|mühafizə/i;
const NAME = /^(?=.{4,60}$)\p{Lu}[\p{L}.'’-]*(\s+\p{Lu}[\p{L}.'’-]*){1,3}$/u;
const HEAD_NAME = /^(full ?name|name|employee( name)?|ф\.?\s?и\.?\s?о\.?|фамилия.*|сотрудник|ad,? ?soyad.*|soyad.*)$/i;
const HEAD_ROLE = /^(position|job ?title|role|title|designation|occupation|должность|профессия|vəzifə|vezife)$/i;
const isName = v => NAME.test(v) && !ROLE.test(v);
const isRole = v => v.length >= 3 && v.length <= 60 && ROLE.test(v);

export function findPeople(text) {
  // Empty cells are kept so that the columns of a table stay in place.
  const rows = String(text || "").split(/\n+/).map(l => l.replace(/^\s*\d+[.)]\s*/, "").split(/\s*[|;\t]\s*|\s*,\s+|\s+[-–—]\s+|\s{3,}/).map(x => x.trim())).filter(r => r.some(Boolean));
  const found = new Map();
  const add = (name, role) => { if (name && role && !found.has(name.toLowerCase())) found.set(name.toLowerCase(), name + " - " + role); };
  // Charts and Word tables are read cell by cell, one per line: decide once whether the name or the position comes first.
  const single = r => r && r.filter(Boolean).length === 1 ? r.find(Boolean) : "";
  let nameFirst = 0, roleFirst = 0;
  rows.forEach((r, i) => { const a = single(r), b = single(rows[i + 1]); if (isName(a) && isRole(b)) nameFirst++; if (isRole(a) && isName(b)) roleFirst++; });
  const byName = nameFirst >= roleFirst;
  let cols = null;
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i], n = r.findIndex(x => HEAD_NAME.test(x)), p = r.findIndex(x => HEAD_ROLE.test(x));
    if (n >= 0 && p >= 0) { cols = [n, p]; continue; }
    if (cols && r.length > Math.max(...cols) && NAME.test(r[cols[0]]) && r[cols[1]]) { add(r[cols[0]], r[cols[1]]); continue; }
    const name = r.find(isName), role = r.find(isRole);
    if (name && role) { add(name, role); continue; }
    const a = single(r), b = single(rows[i + 1]);
    if (byName && isName(a) && isRole(b)) { add(a, b); i++; }
    else if (!byName && isRole(a) && isName(b)) { add(b, a); i++; }
  }
  return [...found.values()].slice(0, 200);
}
const ACTIVITIES = [["height", "Work at height"], ["lifting", "Lifting"], ["excavation", "Excavation"], ["confined", "Confined spaces"], ["hot", "Hot work"], ["electrical", "Electrical work"], ["chemicals", "Chemicals"], ["vehicles", "Vehicles and mobile plant"], ["environment", "Waste and environment"]];
const field = (label, inner) => `<div class="field"><label>${label}</label>${inner}</div>`;

export function initTrainingForm(root) {
  root.innerHTML = field("Company or project", `<input data-tm="tm_company">`)
    + field("Who keeps the training records?", `<input data-tm="tm_owner" placeholder="HSE Manager">`)
    + `<div class="upload-help"><h4>How to upload your staff list</h4><p><strong>What to upload:</strong> the list from HR: staff list, organisation chart or manpower list. Word (.docx), Excel (.xlsx), PDF, TXT or CSV.</p><p><strong>Best layout:</strong> a table with two columns, <em>Name</em> and <em>Position</em>, one person per row. A line such as "John Smith - Welder" also works.</p><p><strong>What happens:</strong> 1. The file is read in your browser. 2. Names and positions appear in the list below. 3. You check and correct them. 4. Press "Create the matrix": every person gets the training required for their position.</p><p><strong>What cannot be read:</strong> scanned pages, photos, charts drawn as pictures or SmartArt, and old .doc or .xls files. Save them as .docx or .xlsx, or type the list.</p><p><strong>Your data:</strong> the file itself is not uploaded. Only the names and positions you see in the list are sent and saved in your document. Do not add ID numbers, phone numbers or other personal details.</p></div>`
    + field("Staff list or organisation chart", `<input type="file" data-tm-file accept=".docx,.pdf,.xlsx,.txt,.csv"><p data-tm-status>No file chosen yet.</p>`)
    + field("People (Name - Position, one per line; check and correct)", `<textarea data-tm="tm_people" rows="6" placeholder="John Smith - Welder"></textarea>`)
    + field("Job roles (needed only without a staff list)", `<textarea data-tm="tm_roles" rows="6" placeholder="Site supervisor\nScaffolder\nWelder\nElectrician\nCrane operator"></textarea>`)
    + field("High-risk activities", `<div>${ACTIVITIES.map(([v, t]) => `<label style="display:inline-flex;gap:6px;margin:4px 12px 4px 0"><input type="checkbox" data-tm-act="${v}" style="width:auto"> ${t}</label>`).join("")}</div>`);
  root.querySelector("[data-tm-file]").addEventListener("change", async e => {
    const file = e.target.files[0], status = root.querySelector("[data-tm-status]");
    if (!file) return;
    status.textContent = "Reading " + file.name + "…";
    try {
      const people = findPeople(await readFile(file));
      if (people.length) root.querySelector('[data-tm="tm_people"]').value = people.join("\n");
      status.textContent = people.length ? people.length + " people found. Check the list below before you create the matrix." : "No names with positions were found. A chart drawn as a picture cannot be read: use a table, or type the list below.";
    } catch (x) { status.textContent = x.message; }
  });
}
export function collectTraining(root) {
  const d = {};
  root.querySelectorAll("[data-tm]").forEach(e => { if (e.value.trim()) d[e.dataset.tm] = e.value.trim(); });
  d.tm_activities = [...root.querySelectorAll("[data-tm-act]:checked")].map(e => e.dataset.tmAct).join("; ");
  return d;
}
export function restoreTraining(root, i) {
  root.querySelectorAll("[data-tm]").forEach(e => { e.value = i[e.dataset.tm] || ""; });
  root.querySelector("[data-tm-file]").value = "";
  const on = String(i.tm_activities || "").split(/\s*;\s*/);
  root.querySelectorAll("[data-tm-act]").forEach(e => { e.checked = on.includes(e.dataset.tmAct); });
}
const NOTE = "Draft matrix. Refresher periods are typical values, not legal limits. Confirm the requirements for your country, client and certificates before approval.";
export const buildTrainingDocx = (lib, o, accent) => buildLegalDocx(lib, o, accent, NOTE);
export const buildTrainingPdf = (jsPDF, autoTable, o, accent) => buildLegalPdf(jsPDF, autoTable, o, accent, NOTE);
