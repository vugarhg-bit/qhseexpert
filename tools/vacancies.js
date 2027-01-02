// Owner's rule (02.01.2027): vacancies live inside "For Candidates" (/talent/candidates/) and nowhere else.
// build-pages.js still builds the list from the jobs agent's data; this moves it into that page and leaves
// the old /jobs/ address as a redirect. Pure text functions, so they can be tested without Node.
const START = "<!--vacancies-->", END = "<!--/vacancies-->";
const WORDS = {
  en: { h: "Open vacancies", find: "Search by role, company or country", none: "No open vacancies at the moment.", emp: "Employers: send us your request" },
  az: { h: "Açıq vakansiyalar", find: "Vəzifə, şirkət və ya ölkə üzrə axtarış", none: "Hazırda açıq vakansiya yoxdur.", emp: "İşəgötürənlər: sorğunuzu göndərin" },
  ru: { h: "Открытые вакансии", find: "Поиск по должности, компании или стране", none: "Сейчас открытых вакансий нет.", emp: "Работодателям: отправьте запрос" },
};
const pre = lang => lang === "en" ? "" : "/" + lang;

// The list, its styles and the "you are leaving" window, cut out of the generated jobs page.
function listFrom(jobsHtml, lang) {
  const a = jobsHtml.indexOf("<style>.btn3d"), m = jobsHtml.indexOf('<div id="jbModal"');
  if (a < 0 || m < 0) return "";
  const z = jobsHtml.indexOf("</script>", m) + "</script>".length;
  return jobsHtml.slice(a, z)
    .replace(/<h1>[\s\S]*?<\/h1>/, "")
    .replace(/<p><a class="btn3d" href="[^"]*#jobs">[\s\S]*?<\/p>/, "")
    .replace(/<a href="\/#contact">[\s\S]*?<\/a>/, '<a href="' + pre(lang) + '/talent/employers/">' + WORDS[lang].emp + "</a>");
}

const FILTER = '<script>(function(){var q=document.getElementById("jobq");if(!q)return;q.addEventListener("input",function(){var v=q.value.trim().toLowerCase();document.querySelectorAll("#vacancies .jl").forEach(function(l){var n=0;l.querySelectorAll("article.job2").forEach(function(a){var on=a.textContent.toLowerCase().indexOf(v)>=0;a.style.display=on?"":"none";if(on)n++});l.style.display=n?"":"none";if(l.previousElementSibling)l.previousElementSibling.style.display=n?"":"none"})})})();</script>';

// Puts the list between the markers of the candidates page. Safe to run again.
function fill(candidatesHtml, jobsHtml, lang) {
  const a = candidatesHtml.indexOf(START), z = candidatesHtml.indexOf(END);
  if (a < 0 || z < a) throw new Error("the candidates page has no place for vacancies");
  const w = WORDS[lang], list = listFrom(jobsHtml || "", lang);
  if (jobsHtml && jobsHtml.indexOf('http-equiv="refresh"') < 0 && !list) throw new Error("the jobs page changed its layout: vacancies not found");
  const inner = '<section id="vacancies"><h2>' + w.h + "</h2>" +
    (list ? '<input id="jobq" type="search" placeholder="' + w.find + '" aria-label="' + w.find + '">' + list + FILTER : "<p>" + w.none + "</p>") + "</section>";
  return candidatesHtml.slice(0, a + START.length) + inner + candidatesHtml.slice(z);
}

// What is left at the old address.
function stub(lang) {
  const to = pre(lang) + "/talent/candidates/#vacancies", full = "https://qhseexpert.com" + pre(lang) + "/talent/candidates/";
  return '<!DOCTYPE html><html lang="' + lang + '"><head><meta charset="utf-8"><title>' + WORDS[lang].h + ' | QHSE Expert</title><link rel="canonical" href="' + full + '">' +
    '<meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=' + to + '"><script>location.replace("' + to + '")</script></head><body><a href="' + to + '">' + WORDS[lang].h + "</a></body></html>\n";
}

// Used by build-pages.js. io = { read(path) -> text or "", write(path, text) }
function move(io) {
  for (const lang of ["en", "az", "ru"]) {
    const dir = pre(lang).slice(1), at = p => (dir ? dir + "/" : "") + p;
    const jobs = io.read(at("jobs/index.html")), page = io.read(at("talent/candidates/index.html"));
    // An already moved list stays as it is when there is no freshly built jobs page.
    if (jobs.indexOf('http-equiv="refresh"') >= 0) continue;
    io.write(at("talent/candidates/index.html"), fill(page, jobs, lang));
    io.write(at("jobs/index.html"), stub(lang));
  }
}
if (typeof module !== "undefined") module.exports = { fill, stub, move, listFrom };
else globalThis.vacancies = { fill, stub, move, listFrom };
