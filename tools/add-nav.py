#!/usr/bin/env python3
"""Put the same main navigation (Home, Services, Training, Documents, QHSE Platform, Jobs, Contact + menu)
into the header of every inner page. Idempotent. Run after any build: python3 tools/add-nav.py"""
import re, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
L = {
 "en": dict(home="Home", services="Services", training="Online Training & Certification", docs="ISO Document Packages", tenders="Tenders", plat="QHSE Platform", jobs="HSE Jobs", tooncap="HSE animations", contact="Contact", news="HSE news", guides="Guides", about="About", kits="Template kits", toon="SafeToon", portal="Client portal", menu="Menu"),
 "ru": dict(home="Главная", services="Услуги", training="Онлайн-обучение и сертификация", docs="Пакеты документов ISO", tenders="Тендеры", plat="QHSE-платформа", jobs="Вакансии", tooncap="анимация по HSE", contact="Контакты", news="Новости", guides="Статьи", about="Обо мне", kits="Комплекты шаблонов", toon="SafeToon", portal="Кабинет клиента", menu="Меню"),
 "az": dict(home="Ana səhifə", services="Xidmətlər", training="Onlayn təlim və sertifikasiya", docs="ISO sənəd paketləri", tenders="Tenderlər", plat="QHSE Platforma", jobs="Vakansiyalar", tooncap="SƏTƏM animasiyası", contact="Əlaqə", news="Xəbərlər", guides="Bələdçilər", about="Haqqımda", kits="Şablon dəstləri", toon="SafeToon", portal="Müştəri kabineti", menu="Menyu"),
}
CSS = """<style id="qnav-css">
header .w{position:relative;max-width:1500px!important;gap:12px!important}header .qn a{font-size:13.5px!important;padding:8px 4px!important}header .langs a{padding:10px 5px!important}
header .qn,header .qa,header .qs{display:flex;align-items:center;gap:18px}header .qn{order:10;flex:0 0 100%;flex-wrap:wrap}header .qn .qt{display:inline-flex;flex-direction:column;line-height:1.15}header .qn .qt small{font-size:11px;font-weight:600;color:#FF9363;line-height:1.2}
header .qn a{white-space:nowrap}
header .qm{position:relative;order:9;margin-left:auto}header .qhome{display:inline-flex;align-items:center;gap:8px;margin-right:auto;padding:7px 12px 7px 12px;border-radius:14px;background:linear-gradient(180deg,rgba(255,255,255,.12),rgba(255,255,255,.05));border:1px solid rgba(255,255,255,.2);box-shadow:0 3px 0 rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.18);color:#fff!important;transition:transform .08s,box-shadow .08s,border-color .15s}header .qhome:hover{border-color:#FF5B1F;transform:translateY(-1px)}header .qhome:active{transform:translateY(3px);box-shadow:none}header .qhome b{margin:0!important;font-size:17px}header .qhome svg{width:28px;height:28px;padding:5px;border-radius:9px;background:#FF5B1F;color:#fff;flex:none}
header .qm summary{list-style:none;cursor:pointer;display:inline-flex;flex-direction:column;justify-content:center;gap:5px;width:44px;height:44px;padding:0 11px;border-radius:12px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.07)}
header .qm summary::-webkit-details-marker{display:none}
header .qhome b::before{display:none!important}header .qhome .qlogo{width:34px;height:34px;flex:none;display:block}header .qhome{display:inline-flex!important;flex-wrap:nowrap!important;flex:none}header .qhome b{white-space:nowrap}header .qhome{max-width:100%}
header .qm summary i{display:block;height:2.5px;border-radius:2px;background:#fff}
header .qm .qd{position:absolute;right:0;top:52px;z-index:80;min-width:240px;padding:10px;border-radius:16px;background:#0e121e;border:1px solid rgba(255,255,255,.14);box-shadow:0 24px 60px rgba(0,0,0,.5)}
header .qm .qd a{display:block;padding:13px 14px;min-height:44px;border-radius:10px;font-size:16px;font-weight:600;color:#e6ecf7!important}
header .qm .qd a:hover{background:rgba(255,255,255,.09)}
header .qm .qd a.mo{display:none}
@media(min-width:901px) and (max-width:1500px){header .qm{order:4;margin-left:0}}
@media(max-width:900px){header .w{gap:8px}header .qn{flex-direction:column;align-items:stretch;gap:8px;order:5;width:100%;min-width:0}header .qa{width:0;min-width:100%;flex-wrap:nowrap;overflow-x:auto;gap:8px;scrollbar-width:none;-webkit-mask-image:linear-gradient(90deg,#000 88%,transparent);mask-image:linear-gradient(90deg,#000 88%,transparent);padding-right:24px;box-sizing:border-box}header .qa::-webkit-scrollbar{display:none}header .qn a{flex:none;display:flex;align-items:center;justify-content:center;min-height:44px;padding:4px 16px!important;border-radius:14px;font-size:13.5px!important;font-weight:700;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);white-space:nowrap}header .qs{gap:6px}header .qs a{flex:1 1 auto!important;padding:4px 6px!important;font-size:12.5px!important;text-align:center}header .qs small{font-size:10.5px!important}header .qm{order:4;margin-left:auto}header .qm .qd{right:0;left:auto;max-width:92vw}}
</style>"""
OLD = re.compile(r'<a href="(?:/(?:ru/|az/)?|/(?:ru/|az/)?#contact|/(?:ru/|az/)?(?:documents|news|guides|tenders|services)/)">[^<]*</a>')
AI_NAME = {"en": "AI Document Builder", "az": "AI sənəd generatoru", "ru": "AI-генератор документов"}
def block(lang):
    t = L[lang]; p = "" if lang == "en" else "/" + lang
    main = [("/ai/", AI_NAME[lang]), (p + "/#training", t["training"]), ("https://app.qhseexpert.com", t["plat"])]
    more = [(p + "/#contact", t["contact"]), (p + "/guides/", t["guides"]), (p + "/services/", t["services"]), (p + "/#about", t["about"])]
    a = "".join(f'<a href="{h}">{x}</a>' for h, x in main)
    sub = f'<span class="qs"><a href="{p}/#jobs">{t["jobs"]}</a><a class="qt" href="{p}/#safetoon"><span>{t["toon"]}</span><small>{t["tooncap"]}</small></a><a href="/portal/">{t["portal"]}</a></span>'
    d = "".join(f'<a href="{h}">{x}</a>' for h, x in more)
    return f'<span class="qn"><span class="qa">{a}</span>{sub}</span><details class="qm"><summary aria-label="{t["menu"]}"><i></i><i></i><i></i></summary><div class="qd">{d}</div></details>'
LOGO = '<img class="qlogo" src="/assets/brand/qhse-expert-badge.svg" alt="" width="34" height="34">'
TOPLOGO = '<img class="qtl" src="/assets/brand/qhse-expert-badge.svg" alt="" width="34" height="34" style="flex:none;width:34px;height:34px;margin-right:6px">'
FAV = '<link rel="icon" type="image/svg+xml" href="/assets/favicon.svg"><link rel="icon" type="image/png" sizes="96x96" href="/assets/favicon-96.png"><link rel="apple-touch-icon" href="/assets/apple-touch-icon.png"><style id="qbrand">.qtl+b::before{display:none!important}</style>'
def brand(s):
    """Logo in the simple top bar and favicon links on every real page (not on redirect stubs)."""
    if 'http-equiv="refresh"' in s or "</head>" not in s: return s
    s = re.sub(r'(<div class="top"><div class="w">)(?:<img class="qtl"[^>]*>)?(?=<b>)', lambda m: m.group(1) + TOPLOGO, s, count=1)
    s = re.sub(r'<link rel="(?:icon|apple-touch-icon)"[^>]*>|<style id="qbrand">.*?</style>', "", s)
    return s.replace("</head>", FAV + "</head>", 1)
n = 0
for f in root.rglob("*.html"):
    rel = f.relative_to(root).as_posix()
    if rel.startswith(("node_modules", "private", "preview", ".git", "tools/", "samples/", "ai/")) or rel in ("index.html", "ru/index.html", "az/index.html"): continue
    s = f.read_text(encoding="utf-8")
    m = re.search(r"<header(?: class=\"top\")?>(.*?)</header>", s, re.S)
    if not m or 'class="w"' not in m.group(0) and "<header>" not in m.group(0): continue
    if 'class="qn"' in m.group(0):
        s = re.sub(r'<span class="qn">.*?</details></span>', "", s, count=1, flags=re.S)
        s = re.sub(r'<span class="qn">.*?</span><details class="qm">.*?</details>', "", s, count=1, flags=re.S)
        s = re.sub(r'<style id="qnav-css">.*?</style>', "", s, count=1, flags=re.S)
        m = re.search(r"<header(?: class=\"top\")?>(.*?)</header>", s, re.S)
    lang = "ru" if (rel.startswith("ru/") or "/ru/" in "/" + rel) else "az" if (rel.startswith("az/") or "/az/" in "/" + rel) else "en"
    inner = m.group(1)
    new = OLD.sub("", inner)
    # insert block after the brand <b>…</b>
    HOUSE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/><path d="M10 19.5v-5h4v5"/></svg>'
    pre = "" if lang == "en" else "/" + lang
    new = re.sub(r'<a class="qhome".*?</a>', lambda mm: re.search(r'<b>.*?</b>', mm.group(0)).group(0), new, count=1, flags=re.S)
    new = re.sub(r'(<b>.*?</b>)', lambda mm: f'<a class="qhome" href="{pre}/" title="{L[lang]["home"]}" aria-label="{L[lang]["home"]}">{LOGO}{mm.group(1)}{HOUSE}</a>', new, count=1, flags=re.S)
    if "</a><span class=\"qn\">" in new: pass
    if "</b>" in new: new = new.replace("</svg></a>", "</svg></a>" + block(lang), 1)
    else: new = block(lang) + new
    s2 = s.replace(inner, new, 1)
    if "qnav-css" not in s2: s2 = s2.replace("</head>", CSS + "</head>", 1)
    f.write_text(s2, encoding="utf-8"); n += 1
for f in root.rglob("*.html"):
    rel = f.relative_to(root).as_posix()
    if rel.startswith(("node_modules", "private", "preview", ".git", "tools/", "samples/", "google")): continue
    s = f.read_text(encoding="utf-8"); t = brand(s)
    if t != s: f.write_text(t, encoding="utf-8")
print("nav added to", n, "pages")
