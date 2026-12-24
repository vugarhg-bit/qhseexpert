// "Report an error" under a finished document. Writes to ai_error_reports (qhse-platform migration 0029); the document text is not sent.
import { KINDS, placesOf, reportRow } from "./report-core.js?v=1";
export function initReport(host, { supabase, state }) {
  host.innerHTML = `<button type="button" class="secondary" data-r="open" aria-expanded="false" style="min-height:44px">Report an error in this document</button>
<form class="panel2 quick hidden" data-r="form" style="margin-top:10px"><h3>Report an error</h3>
<div class="field"><label for="rep-place">Where?</label><select id="rep-place" style="min-height:44px"></select></div>
<fieldset class="field" style="border:0;padding:0;margin:0 0 12px;min-width:0"><legend style="font-weight:700;padding:0 0 6px">What is wrong?</legend><div class="chips">${KINDS.map(([v, t]) => `<label class="chip"><input type="radio" name="rep-kind" value="${v}"><span>${t}</span></label>`).join("")}</div></fieldset>
<div class="field"><label for="rep-text">In your words: what is wrong and how should it be?</label><textarea id="rep-text" rows="4" maxlength="2000"></textarea></div>
<p class="small muted">We receive the place, your choice, your text, and the type and version of the document. The rest of the document is not sent. Please do not write names or other personal data.</p>
<div class="row"><button type="submit" class="primary" style="min-height:44px">Send report</button><button type="button" class="secondary" data-r="close" style="min-height:44px">Cancel</button></div></form>
<div class="small muted" data-r="msg" role="status"></div>`;
  const q = s => host.querySelector(s), form = q('[data-r="form"]'), open = q('[data-r="open"]'), msg = q('[data-r="msg"]'), send = q('[type="submit"]');
  let shownFor = null;
  const show = on => { form.classList.toggle("hidden", !on); open.classList.toggle("hidden", on); open.setAttribute("aria-expanded", String(on)); };
  open.onclick = () => {
    const s = state(), sel = q("#rep-place"); sel.replaceChildren(...placesOf(s.content, s.type).map(p => { const o = document.createElement("option"); o.textContent = p; return o; }));
    msg.textContent = ""; shownFor = s.doc; show(true); sel.focus();
  };
  q('[data-r="close"]').onclick = () => { show(false); msg.textContent = ""; open.focus(); };
  form.oninput = () => { msg.textContent = ""; };
  form.onsubmit = async e => {
    e.preventDefault(); send.disabled = true; msg.textContent = "Sending…";
    try {
      const s = state(), row = reportRow({ org: s.org, doc: s.doc, place: q("#rep-place").value, kind: q('[name="rep-kind"]:checked')?.value, comment: q("#rep-text").value });
      const { error } = await supabase().from("ai_error_reports").insert(row); if (error) throw Error(error.message);
      form.reset(); show(false); msg.textContent = "Thank you. We received your report and will check it. If the advice can hurt someone, do not use this document until it is corrected.";
    } catch (x) { msg.textContent = "Not sent: " + x.message; } finally { send.disabled = false; }
  };
  // Called when a document is shown: a form that was opened for another document is closed.
  return () => { const s = state(); host.classList.toggle("hidden", !s.doc); if (s.doc !== shownFor) { form.reset(); show(false); msg.textContent = ""; shownFor = s.doc; } };
}
