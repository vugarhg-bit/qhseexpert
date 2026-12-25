// Gap analysis: company profile, file upload (read in the browser), Word and PDF export.
import { readFile } from "./review.js?v=6";
import { buildLegalDocx, buildLegalPdf } from "./legal.js?v=1";

const STANDARDS = [["9001", "ISO 9001 quality"], ["14001", "ISO 14001 environment"], ["45001", "ISO 45001 health and safety"]];
const ACTIVITIES = [["lifting", "Lifting"], ["height", "Work at height"], ["confined", "Confined spaces"], ["hot", "Hot work"], ["electrical", "Electrical work"], ["excavation", "Excavation"]];
const MAX_FILES = 40, TOTAL = 300_000;
const field = (label, inner) => `<div class="field"><label>${label}</label>${inner}</div>`;
const boxes = (attr, list) => `<div>${list.map(([v, t]) => `<label style="display:inline-flex;gap:6px;margin:4px 12px 4px 0"><input type="checkbox" ${attr}="${v}" style="width:auto"> ${t}</label>`).join("")}</div>`;
let files = [];

function list(root) {
  root.querySelector("[data-ga-list]").textContent = files.length ? files.length + " file(s): " + files.map(f => f.name).join(", ") : "No files yet.";
}
export function initGapForm(root) {
  root.innerHTML = `<p><strong>Paid plans only (Pro, Premium and Gold).</strong> Upload your own documents: you get what your company needs, what you have, what is missing and what to improve.</p>`
    + field("Company", `<input data-ga="ga_company">`)
    + field("Industry", `<input data-ga="ga_industry" placeholder="Construction, oil and gas, manufacturing">`)
    + field("Country", `<input data-ga="ga_country">`)
    + field("Number of people", `<select data-ga="ga_size"><option value="">Not stated</option><option>1-9</option><option>10-49</option><option>50-249</option><option>250 or more</option></select>`)
    + field("Standards *", boxes("data-ga-std", STANDARDS))
    + field("High-risk activities", boxes("data-ga-act", ACTIVITIES))
    + `<div class="upload-help"><h4>How to upload your documents</h4><p><strong>What to upload:</strong> the documents your company already has: policy, risk assessments, procedures, training matrix, emergency plan, audit reports, registers. Up to 40 files: Word (.docx), Excel (.xlsx), PDF, TXT or CSV.</p><p><strong>Tip:</strong> give each file a clear name, for example "HSE Policy" or "Risk assessment scaffolding". It is recognised better.</p><p><strong>What happens:</strong> 1. Fill in your company profile and tick the standards. 2. Choose all files at once. 3. Press "Analyse my documents". 4. You get what is required, what you have, what is missing and what to improve.</p><p><strong>What cannot be read:</strong> scanned pages and photos without text, and old .doc or .xls files.</p><p><strong>Your data:</strong> files are read in your browser. Their text is sent only for this check and is not stored. The report keeps the file names.</p></div>`
    + field("Your documents * (Word, PDF, Excel or text; up to " + MAX_FILES + ")", `<input type="file" data-ga-file multiple accept=".docx,.pdf,.xlsx,.txt,.csv,.md"><p data-ga-list>No files yet.</p><p>The files are read in your browser. Only their text is sent for the check, and it is not stored.</p>`);
  root.querySelector("[data-ga-file]").addEventListener("change", async e => {
    const status = root.querySelector("[data-ga-list]"), picked = [...e.target.files].slice(0, MAX_FILES), errors = [];
    files = [];
    for (const [i, f] of picked.entries()) {
      status.textContent = "Reading file " + (i + 1) + " of " + picked.length + "…";
      try { files.push({ name: f.name, text: await readFile(f) }); }
      catch (x) { errors.push(f.name + ": " + x.message); }
    }
    list(root);
    if (errors.length) status.textContent += " Not read: " + errors.join("; ");
  });
}
// Long files keep their beginning and end (title block and signatures).
function cut(text, max) { return text.length <= max ? text : text.slice(0, Math.floor(max * 0.75)) + "\n" + text.slice(-Math.floor(max * 0.25)); }
export function collectGap(root) {
  const d = {};
  root.querySelectorAll("[data-ga]").forEach(e => { if (e.value.trim()) d[e.dataset.ga] = e.value.trim(); });
  d.ga_standards = [...root.querySelectorAll("[data-ga-std]:checked")].map(e => e.dataset.gaStd).join("; ");
  d.ga_activities = [...root.querySelectorAll("[data-ga-act]:checked")].map(e => e.dataset.gaAct).join("; ");
  const share = files.length ? Math.floor(TOTAL / files.length) : TOTAL;
  d.ga_files = JSON.stringify(files.map(f => ({ name: f.name, text: cut(f.text, Math.min(share, 40_000)) })));
  return d;
}
export function restoreGap(root, i) {
  files = [];
  root.querySelectorAll("[data-ga]").forEach(e => { e.value = i[e.dataset.ga] || ""; });
  const std = String(i.ga_standards || "").split(/\s*;\s*/), act = String(i.ga_activities || "").split(/\s*;\s*/);
  root.querySelectorAll("[data-ga-std]").forEach(e => { e.checked = std.includes(e.dataset.gaStd); });
  root.querySelectorAll("[data-ga-act]").forEach(e => { e.checked = act.includes(e.dataset.gaAct); });
  root.querySelector("[data-ga-file]").value = "";
  list(root);
}
// The report uses the same landscape table layout as the legal register, with its own note.
const NOTE = "Automatic check of the documents supplied. It is not a certification audit and does not confirm that the content is correct.";
export const buildGapDocx = (lib, o, accent) => buildLegalDocx(lib, o, accent, NOTE);
export const buildGapPdf = (jsPDF, autoTable, o, accent) => buildLegalPdf(jsPDF, autoTable, o, accent, NOTE);
