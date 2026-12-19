#!/usr/bin/env python3
"""Build the ISO audit readiness checklist landing pages (EN, RU) from checklist.json.
Run: python3 -I tools/lead-magnet/build.py
The intro, section names and score guide are on the page; the full checklist opens after the e-mail form."""
import json, html, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
D = json.loads((ROOT / "tools" / "lead-magnet" / "checklist.json").read_text(encoding="utf-8"))
SITE = "https://qhseexpert.com"
SLUG = "iso-audit-readiness-checklist"
LOG = "https://script.google.com/macros/s/AKfycbz9fZAyfLdWN4Qxg_8VgqiZadAGl-Q10RMAGdp6qNsrga6I82R3HIhRmXYuMo0bj1U/exec"
UI = {
 "en": {"home": "Home", "pre": "/", "tsuf": "Free checklist", "desc": "Free ISO 9001, 14001 and 45001 audit readiness checklist: 37 yes/no questions from a lead auditor, with a score that shows if you are ready for certification.",
        "inside": "What the checklist covers", "scoreh": "How to read your score", "formh": "Get the full checklist free",
        "name": "Your name", "email": "Work e-mail", "company": "Company (optional)", "agree": "I agree that QHSE Expert may e-mail me about this checklist and related services. I can unsubscribe at any time.",
        "privacy": "Privacy policy", "btn": "Open the checklist", "err": "Please enter a valid e-mail and tick the box.",
        "yes": "Yes", "no": "No", "your": "Your score", "print": "Print or save as PDF", "items": "questions",
        "contact": "Ask a question", "wa": "Ask on WhatsApp", "faqh": "Frequently asked questions",
        "faq": [["Which standards does it cover?", "ISO 9001 (2015 and 2026 editions), ISO 14001 (2015 and 2026 editions) and ISO 45001:2018. Lines that apply to one standard only are marked."],
                ["Is it really free?", "Yes. You give your e-mail and the checklist opens at once in your browser; you can print it or save it as PDF."],
                ["Who wrote it?", "Vugar Hasanov, ISO 9001 and ISO 45001 Lead Auditor with 25+ years in Quality and HSE."]],
        "rel": [["/iso-9001-documents/", "ISO 9001 documents and templates"], ["/iso-45001-documents/", "ISO 45001 documents and templates"], ["/iso-consultant-azerbaijan/", "ISO consulting and implementation"]]},
 "ru": {"home": "Главная", "pre": "/ru/", "tsuf": "Бесплатный чек-лист", "desc": "Бесплатный чек-лист готовности к аудиту ISO 9001, 14001 и 45001: 37 вопросов «да/нет» от ведущего аудитора и оценка готовности к сертификации.",
        "inside": "Что проверяет чек-лист", "scoreh": "Как понять результат", "formh": "Получите полный чек-лист бесплатно",
        "name": "Ваше имя", "email": "Рабочий e-mail", "company": "Компания (необязательно)", "agree": "Я согласен, что QHSE Expert может писать мне по поводу этого чек-листа и связанных услуг. Отписаться можно в любой момент.",
        "privacy": "Политика конфиденциальности", "btn": "Открыть чек-лист", "err": "Укажите корректный e-mail и отметьте согласие.",
        "yes": "Да", "no": "Нет", "your": "Ваш результат", "print": "Распечатать или сохранить в PDF", "items": "вопросов",
        "contact": "Задать вопрос", "wa": "Написать в WhatsApp", "faqh": "Частые вопросы",
        "faq": [["Какие стандарты охватывает чек-лист?", "ISO 9001 (редакции 2015 и 2026), ISO 14001 (редакции 2015 и 2026) и ISO 45001:2018. Пункты, которые относятся только к одному стандарту, отмечены."],
                ["Это действительно бесплатно?", "Да. Вы указываете e-mail, и чек-лист сразу открывается в браузере; его можно распечатать или сохранить в PDF."],
                ["Кто автор?", "Вугар Гасанов, ведущий аудитор ISO 9001 и ISO 45001, более 25 лет в качестве и HSE."]],
        "rel": [["/ru/iso-9001-documents/", "Документы и шаблоны ISO 9001"], ["/ru/iso-45001-documents/", "Документы по охране труда ISO 45001"], ["/ru/iso-consultant-azerbaijan/", "Консалтинг и внедрение ISO"]]},
}
e = lambda s: html.escape(s, quote=True)
STYLE = """<style>
.lm-form{display:grid;gap:10px;max-width:520px;margin:14px 0}.lm-form input[type=text],.lm-form input[type=email]{padding:12px;border:1px solid #c9d3df;border-radius:8px;font:inherit}
.lm-form label.ck{display:flex;gap:8px;align-items:flex-start;font-size:14px}.lm-err{color:#c0392b;font-size:14px;min-height:1em}
.lm-sec h3{margin:22px 0 8px}.lm-q{display:flex;gap:12px;align-items:flex-start;justify-content:space-between;border-bottom:1px solid #e3e8ee;padding:10px 0}
.lm-q span{flex:1}.lm-q .yn{display:flex;gap:6px;white-space:nowrap}.lm-q button{border:1px solid #c9d3df;background:#fff;border-radius:6px;padding:6px 12px;cursor:pointer;font:inherit}
.lm-q button[aria-pressed=true]{background:#0E2F56;color:#fff;border-color:#0E2F56}.lm-score{position:sticky;bottom:0;background:#f3f6f9;border-top:2px solid #22B38F;padding:12px;margin-top:16px}
@media print{.top,footer,.lm-hide-print,.cta{display:none!important}.lm-q button{display:none}.lm-q button[aria-pressed=true]{display:inline}}
</style>"""
def page(lang):
    c, u = D[lang], UI[lang]
    url = f"{SITE}{u['pre']}{SLUG}/"
    alt = "".join(f'<link rel="alternate" hreflang="{l}" href="{SITE}{UI[l]["pre"]}{SLUG}/">' for l in UI) + f'<link rel="alternate" hreflang="x-default" href="{SITE}/{SLUG}/">'
    n = sum(len(s[1]) for s in c["sections"])
    ld = [{"@context": "https://schema.org", "@type": "WebPage", "name": c["title"], "description": u["desc"], "url": url, "inLanguage": lang,
           "publisher": {"@type": "Organization", "name": "QHSE Expert", "url": SITE + "/"}},
          {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in u["faq"]]}]
    langs = " ".join(f'<a href="{UI[l]["pre"]}{SLUG}/"{" style=\"font-weight:800\"" if l == lang else ""}>{l.upper()}</a>' for l in UI)
    secs = "".join(f"<li>{e(s[0])} ({len(s[1])})</li>" for s in c["sections"])
    score = "".join(f'<div class="card" style="margin:8px 0"><h3>{e(a)}</h3><p>{e(b)}</p></div>' for a, b in c["score"])
    faq = "".join(f'<div class="card" style="margin:8px 0"><h3>{e(q)}</h3><p>{e(a)}</p></div>' for q, a in u["faq"])
    rel = "".join(f'<li><a href="{h}">{e(t)}</a></li>' for h, t in u["rel"])
    data = json.dumps({"s": c["sections"], "score": c["score"], "yes": u["yes"], "no": u["no"], "your": u["your"], "print": u["print"], "err": u["err"], "lang": lang, "log": LOG}, ensure_ascii=False).replace("</", "<\\/")
    return f"""<!DOCTYPE html>
<html lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(c["short"])} {e(u["tsuf"])} | QHSE Expert</title><meta name="description" content="{e(u["desc"])}"><link rel="canonical" href="{url}">{alt}
<meta property="og:type" content="website"><meta property="og:site_name" content="QHSE Expert"><meta property="og:title" content="{e(c["title"])}"><meta property="og:description" content="{e(u["desc"])}"><meta property="og:url" content="{url}"><meta property="og:image" content="{SITE}/thumb.png"><meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Unbounded:wght@500;600;700&family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/portal.css?v=5">{STYLE}<script data-goatcounter="https://qhseexpert.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script><script src="/assets/visits.js"></script><script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script></head>
<body>
<div class="top"><div class="w"><b>QHSE Expert</b><a href="{u["pre"]}">{e(u["home"])}</a><a href="{u["pre"]}#kits" class="hide-s">ISO kits</a><a href="/portal/">Client portal</a><span style="margin-left:auto">{langs}</span></div></div>
<main><p class="meta" style="font-size:14px"><a href="{u["pre"]}">{e(u["home"])}</a> › {e(c["short"])}</p>
<h1>{e(c["title"])}</h1><p class="lead">{e(c["intro"])}</p>
<div id="lm-gate"><h2>{e(u["inside"])}</h2><ul>{secs}</ul><p>{n} {e(u["items"])}</p>
<h2>{e(u["formh"])}</h2>
<form class="lm-form" id="lm-form" novalidate><input type="text" name="name" placeholder="{e(u["name"])}" autocomplete="name"><input type="email" name="email" placeholder="{e(u["email"])}" autocomplete="email" required><input type="text" name="company" placeholder="{e(u["company"])}" autocomplete="organization"><input type="text" name="website" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true">
<label class="ck"><input type="checkbox" name="agree"> <span>{e(u["agree"])} <a href="/privacy/">{e(u["privacy"])}</a></span></label><div class="lm-err" id="lm-err"></div><button class="btn" type="submit">{e(u["btn"])}</button></form></div>
<div id="lm-full" hidden></div>
<h2>{e(u["scoreh"])}</h2>{score}
<h2>{e(u["faqh"])}</h2>{faq}<ul>{rel}</ul>
<div class="cta"><p>{e(c["cta"])}</p><a class="btn" href="{u["pre"]}#contact">{e(u["contact"])}</a> <a class="btn" href="https://wa.me/994506287731">{e(u["wa"])}</a></div></main>
<footer>© QHSE Expert · <a href="{u["pre"]}">qhseexpert.com</a> · info@qhseexpert.com · WhatsApp +994 50 628 77 31</footer>
<script>(function(){{var D={data};
var f=document.getElementById("lm-form"),full=document.getElementById("lm-full"),err=document.getElementById("lm-err");
function esc(s){{return String(s).replace(/[&<>"]/g,function(c){{return{{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}}[c]}})}}
function open(){{var h="",i=0;D.s.forEach(function(sec){{h+='<div class="lm-sec"><h3>'+esc(sec[0])+'</h3>';sec[1].forEach(function(q){{h+='<div class="lm-q"><span>'+(++i)+". "+esc(q)+'</span><span class="yn"><button type="button" data-v="1" aria-pressed="false">'+esc(D.yes)+'</button><button type="button" data-v="0" aria-pressed="false">'+esc(D.no)+'</button></span></div>'}});h+="</div>"}});
h+='<div class="lm-score"><b>'+esc(D.your)+': <span id="lm-n">0</span> / '+i+'</b> <span id="lm-v"></span> <button type="button" class="btn lm-hide-print" onclick="window.print()">'+esc(D.print)+'</button></div>';
full.innerHTML=h;full.hidden=false;document.getElementById("lm-gate").hidden=true;
full.addEventListener("click",function(ev){{var b=ev.target.closest("button[data-v]");if(!b)return;b.parentNode.querySelectorAll("button").forEach(function(x){{x.setAttribute("aria-pressed",x===b?"true":"false")}});
var y=full.querySelectorAll('button[data-v="1"][aria-pressed=true]').length;document.getElementById("lm-n").textContent=y;var v=y>=34?D.score[0]:y>=26?D.score[1]:D.score[2];document.getElementById("lm-v").textContent="· "+v[1]}});
full.scrollIntoView({{behavior:"smooth"}})}}
try{{if(localStorage.getItem("qe-lm"))open()}}catch(x){{}}
f.addEventListener("submit",function(ev){{ev.preventDefault();var em=f.elements.email.value.trim();if(!/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(em)||!f.elements.agree.checked){{err.textContent=D.err;return}}
if(f.elements.website.value)return;var body={{event:"lead",source:"iso-audit-readiness-checklist",lang:D.lang,name:f.elements.name.value.trim().slice(0,100),email:em.slice(0,150),company:f.elements.company.value.trim().slice(0,150),page:location.pathname,ua:navigator.userAgent.slice(0,120)}};
try{{fetch(D.log,{{method:"POST",mode:"no-cors",headers:{{"Content-Type":"text/plain;charset=utf-8"}},body:JSON.stringify(body),keepalive:true}}).catch(function(){{}})}}catch(x){{}}
try{{if(window.goatcounter&&window.goatcounter.count)window.goatcounter.count({{path:"lead-checklist-"+D.lang,title:"Checklist lead",event:true}})}}catch(x){{}}
try{{localStorage.setItem("qe-lm","1")}}catch(x){{}}open()}})}})();</script>
</body></html>
"""
for lang in UI:
    out = ROOT / (UI[lang]["pre"].strip("/")) / SLUG / "index.html" if lang != "en" else ROOT / SLUG / "index.html"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(page(lang), encoding="utf-8")
    print("wrote", out.relative_to(ROOT))
