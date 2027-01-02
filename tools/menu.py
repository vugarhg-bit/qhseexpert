#!/usr/bin/env python3
"""The one site menu for every page (EN, AZ, RU) and the order of the home page blocks.

  python3 tools/menu.py          put the menu on all pages (safe to run again)
  python3 tools/menu.py --check  fail if any page has an old or different menu

Edit GROUPS below to add a page to the menu, then run this script."""
import pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
LANGS = ("en", "az", "ru")
SKIP = ("tools/", "private/", "samples/", "node_modules/", "preview/", ".git/", "leadgen", "ai/app/", "google", "404.html")

# (icon, (name en, az, ru), (note en, az, ru), target). "#x" is a block on the home page.
GROUPS = [
    (("Products", "Məhsullar", "Продукты"), [
        ("🛒", ("All products", "Bütün məhsullar", "Все продукты"), ("Everything we sell, with prices", "Satdığımız hər şey qiymətləri ilə", "Всё, что мы продаём, с ценами"), "/products/"),
        ("🗂️", ("ISO kits", "ISO dəstləri", "ISO-комплекты"), ("ISO 9001 and 45001 templates", "ISO 9001 və 45001 şablonları", "Шаблоны ISO 9001 и 45001"), "#kits"),
        ("🏆", ("Win the Tender", "Tender paketi", "Тендерный пакет"), ("Gap check of your bid", "Tender sənədlərinin yoxlanması", "Проверка тендерных документов"), "/win-tender/"),
        ("🎯", ("Career Hub", "Karyera", "Карьера HSE"), ("Interview packs and books", "Müsahibə və kitablar", "Собеседования и книги"), "/career/"),
    ]),
    (("Jobs & Talent", "İş və kadrlar", "Работа и кадры"), [
        ("🧑‍💼", ("For candidates", "Namizədlər üçün", "Кандидатам"), ("Vacancies and CV", "Vakansiyalar və CV", "Вакансии и CV"), "/talent/candidates/"),
        ("🏢", ("For employers", "İşəgötürənlər üçün", "Компаниям и HR"), ("Find QHSE staff", "QHSE kadrı tapın", "Найти сотрудника QHSE"), "/talent/employers/"),
        ("💼", ("HSE jobs", "HSE vakansiyaları", "Вакансии HSE"), ("Latest openings", "Yeni elanlar", "Свежие объявления"), "/talent/candidates/#vacancies"),
    ]),
    (("Training", "Təlim", "Обучение"), [
        ("🎓", ("Online courses", "Onlayn kurslar", "Онлайн-курсы"), ("Exam and certificate", "İmtahan və sertifikat", "Экзамен и сертификат"), "#training"),
        ("🆓", ("Free HSE courses", "Pulsuz kurslar", "Бесплатные курсы"), ("Start without paying", "Ödənişsiz başlayın", "Начать без оплаты"), "/free-hse-courses/"),
        ("👥", ("Team training", "Komanda təlimi", "Обучение команд"), ("For employers", "İşəgötürənlər üçün", "Для работодателей"), "#team-training"),
        ("🎬", ("SafeToon", "SafeToon", "SafeToon"), ("HSE animations", "SƏTƏM animasiyaları", "HSE-анимации"), "#safetoon"),
        ("✅", ("Verify a certificate", "Sertifikatı yoxla", "Проверить сертификат"), ("By its number", "Nömrəsinə görə", "По номеру"), "/verify/"),
        ("📄", ("Training terms", "Təlim şərtləri", "Условия обучения"), ("Fees and certificates", "Ödəniş və sertifikat", "Оплата и сертификат"), "/terms/training/"),
    ]),
    (("Platform", "Platforma", "Платформа"), [
        ("🖥️", ("QHSE Platform", "QHSE Platforma", "QHSE-платформа"), ("The whole system on one screen", "Bütün sistem bir ekranda", "Вся система на одном экране"), "https://app.qhseexpert.com"),
        ("📊", ("HSE KPI calculator", "HSE KPI kalkulyatoru", "Калькулятор HSE KPI"), ("TRIR, LTIFR and more", "TRIR, LTIFR və başqaları", "TRIR, LTIFR и другие"), "/hse-kpi/"),
    ]),
    (("Resources", "Faydalı", "Полезное"), [
        ("📚", ("Guides", "Bələdçilər", "Руководства"), ("Practical articles", "Praktik məqalələr", "Практические статьи"), "/guides/"),
    ]),
    (("Company", "Şirkət", "Компания"), [
        ("🛠️", ("Services", "Xidmətlər", "Услуги"), ("Consulting and inspection", "Konsaltinq və inspeksiya", "Консалтинг и инспекции"), "/services/"),
        ("ℹ️", ("About us", "Haqqımızda", "О нас"), ("Who we are", "Biz kimik", "Кто мы"), "#about"),
        ("🧭", ("How we work", "Necə işləyirik", "Как мы работаем"), ("Steps of a project", "Layihənin mərhələləri", "Этапы работы"), "#how"),
        ("✉️", ("Contact", "Əlaqə", "Контакты"), ("Discuss your project", "Layihənizi müzakirə edək", "Обсудить проект"), "#contact"),
    ]),
]
# The AI generator has its own button: name, description (en, az, ru), page.
AI = (("AI Document Generator", "AI Sənəd Generatoru", "ИИ-генератор документов"),
      ("Creates HSE and quality documents in minutes", "SƏTƏM və keyfiyyət sənədlərini dəqiqələr içində yaradır",
       "Создаёт документы HSE и качества за минуты"), "/ai/")
# Old names of the generator: they did not say that it writes the document.
OLD_AI_NAMES = ("AI " + "Documents", "AI " + "Sənədlər", "ИИ-" + "документы", "ИИ-" + "Документы")
PORTAL = ("Client portal", "Müştəri kabineti", "Кабинет клиента")
# Home page blocks follow the order of the menu.
ORDER = ["trainbanner", "jobsbanner", "digital", "aidocs", "kits", "training", "team-training", "safetoon", "platform", "services", "kpi", "library", "jobs", "about", "how", "stats", "contact"]
HOMES = ("index.html", "az/index.html", "ru/index.html")
BLOCK = re.compile(r"<!--qmenu-->.*?<!--/qmenu-->", re.S)
HEAD = '<link rel="stylesheet" href="/assets/menu.css?v=3" id="qmenu-css"><script src="/assets/menu.js?v=2" defer></script>'


def lang_of(rel):
    parts = rel.split("/")[:-1]
    return next((p for p in parts if p in ("az", "ru")), "en")


def url_of(rel):
    return "/" + (rel[: -len("index.html")] if rel.endswith("index.html") else rel)


def counterpart(rel, lang):
    """The same page in another language, or that language's home page."""
    parts = [p for p in rel.split("/") if p not in ("az", "ru")]
    if lang == "en":
        tries = ["/".join(parts)]
    else:
        tries = ["/".join([lang] + parts), "/".join(parts[:-1] + [lang, parts[-1]])]
    for t in tries:
        f = ROOT / t
        if f.is_file() and 'http-equiv="refresh"' not in f.read_text(encoding="utf-8"):
            return url_of(t)
    return "/" if lang == "en" else f"/{lang}/"


def href(target, lang, home):
    pre = "" if lang == "en" else "/" + lang
    if target.startswith("#"):
        return target if home else f"{pre}/{target}"
    if target.startswith("http"):
        return target
    page, _, block = target.partition("#")
    if pre and (ROOT / (pre + page + "index.html").lstrip("/")).is_file():
        return pre + target
    return target


def render(rel):
    lang = lang_of(rel); i = LANGS.index(lang); home = rel in HOMES
    def tr(texts):
        # The portal changes language without reloading, so its menu carries all three.
        return f' data-l10n="{"|".join(texts)}"' if rel.startswith("portal/") else ""

    groups = ""
    for names, items in GROUPS:
        links = "".join(
            f'<a href="{href(t, lang, home)}"><i aria-hidden="true">{icon}</i><span><b{tr(n)}>{n[i]}</b><small{tr(d)}>{d[i]}</small></span></a>'
            for icon, n, d, t in items)
        groups += f'<li><button type="button" class="qm-t" aria-expanded="false"{tr(names)}>{names[i]}</button><div class="qm-d"><div>{links}</div></div></li>'
    if home or rel.startswith("portal/"):
        # These pages switch language with their own script.
        langs = "".join(f'<button type="button" id="l-{l}" data-l="{l}"{" class=on" if l == lang else ""}>{l.upper()}</button>' for l in LANGS)
    else:
        langs = "".join(f'<a href="{counterpart(rel, l)}" hreflang="{l}"{" class=on" if l == lang else ""}>{l.upper()}</a>' for l in LANGS)
    root = "/" if lang == "en" else f"/{lang}/"
    name, note, page = AI
    ai = (f'<a class="qm-ai" href="{href(page, lang, home)}"><i aria-hidden="true">✨</i>'
          f'<span><b{tr(name)}>{name[i]}</b><small{tr(note)}>{note[i]}</small></span></a>')
    return (f'<!--qmenu--><div id="qmenu" role="navigation"><div class="qm-r">'
            f'<a class="qm-logo" href="{root}"><img src="/assets/brand/qhse-expert-badge.svg" alt="" width="36" height="36">QHSE Expert</a>'
            f'{ai}<ul id="qm-list">{groups}</ul><div class="lang" role="group" aria-label="Language">{langs}</div>'
            f'<a class="qm-cta" href="/portal/"{tr(PORTAL)}>{PORTAL[i]}</a>'
            f'<button type="button" class="qm-bg" aria-label="Menu" aria-expanded="false" aria-controls="qm-list">☰</button></div></div><!--/qmenu-->')


def clean_header(m):
    """Drop the old menu from a page header; keep headers that carry a page's own title and controls."""
    h = m.group(0)
    if 'class="qn"' not in h and 'class="w"' not in h and 'class="back"' not in h:
        return h
    if "<h1" not in h:
        # A header that names a product keeps the name as a line under the menu.
        name = re.search(r'class="brand"[^>]*>.*?<span>([^<]+)<small>([^<]+)</small>', h, re.S)
        return f'<p class="wrap" style="margin-top:18px;font-weight:700;opacity:.75">{name.group(1)} · {name.group(2)}</p>' if name else ""
    h = re.sub(r'<span class="qn">.*?</details></span>', "", h, flags=re.S)
    return re.sub(r'<span class="qn">.*?</span><details class="qm">.*?</details>', "", h, flags=re.S)


def reorder(s):
    main = re.search(r"(<main\b[^>]*>)(.*)(</main>)", s, re.S)
    if not main:
        return s
    body, spans, depth, start = main.group(2), [], 0, 0
    for t in re.finditer(r"<section\b|</section>", body):
        if t.group(0) != "</section>":
            if not depth: start = t.start()
            depth += 1
        else:
            depth -= 1
            if not depth: spans.append((start, t.end()))

    def rank(block):
        tag = block[: block.index(">")]
        words = re.findall(r'(?:id|class)="([^"]*)"', tag)
        words = " ".join(words).split()
        return next((ORDER.index(w) for w in words if w in ORDER), len(ORDER))

    blocks = sorted((body[a:b] for a, b in spans), key=rank)
    out, last = "", 0
    for (a, b), block in zip(spans, blocks):
        out += body[last:a] + block; last = b
    out += body[last:]
    return s[: main.start(2)] + out + s[main.end(2):]


def apply(rel, s):
    if 'http-equiv="refresh"' in s or "</head>" not in s or "<body" not in s:
        return s
    menu = render(rel)
    if BLOCK.search(s):
        s = BLOCK.sub(lambda m: menu, s, count=1)
    elif rel in HOMES:
        s, n = re.subn(r'<nav><div class="wrap">.*?</nav>', lambda m: menu, s, count=1, flags=re.S)
        if not n:
            return s
    else:
        s = re.sub(r'<div class="top"><div class="w">.*?</div></div>(?=\s*<(?:main|div|section|h1|p)\b)', "", s, count=1, flags=re.S)
        s = re.sub(r"<header\b[^>]*>.*?</header>", clean_header, s, count=1, flags=re.S)
        s = re.sub(r"<body\b[^>]*>", lambda m: m.group(0) + menu, s, count=1)
    s = re.sub(r'<style id="qnav-css">.*?</style>', "", s, flags=re.S)
    s = re.sub(r"/assets/menu\.css\?v=\d+", "/assets/menu.css?v=3", s)
    s = re.sub(r"/assets/menu\.js\?v=\d+", "/assets/menu.js?v=2", s)
    if 'id="qmenu-css"' not in s:
        s = s.replace("</head>", HEAD + "</head>", 1)
    return reorder(s) if rel in HOMES else s


def pages():
    for f in sorted(ROOT.rglob("*.html")):
        rel = f.relative_to(ROOT).as_posix()
        if not rel.startswith(SKIP):
            yield f, rel


def read(f):
    return f.read_bytes().decode("utf-8")


def check():
    errors = []
    ids = {l: set(re.findall(r'\bid="([^"]+)"', read(ROOT / h))) for l, h in zip(LANGS, HOMES)}
    for f, rel in pages():
        s = read(f)
        if 'http-equiv="refresh"' in s or "</head>" not in s or "<body" not in s:
            continue
        found = BLOCK.findall(s)
        if len(found) != 1: errors.append(f"{rel}: must have exactly one site menu (run tools/menu.py)"); continue
        if found[0] != render(rel): errors.append(f"{rel}: site menu differs from tools/menu.py")
        if 'class="qn"' in s or '<div id="navlinks">' in s or '<div class="top"><div class="w">' in s:
            errors.append(f"{rel}: old menu is still on the page")
        if "/assets/menu.css" not in s or "/assets/menu.js" not in s: errors.append(f"{rel}: menu files are not loaded")
        if apply(rel, s) != s: errors.append(f"{rel}: page is out of date (run tools/menu.py)")
    for lang in LANGS:
        for _, items in GROUPS:
            for item in items:
                t = item[3]
                if t.startswith("#"):
                    if t[1:] not in ids[lang]: errors.append(f"menu {lang}: the home page has no block {t}")
                elif t.startswith("/"):
                    u, _, block = href(t, lang, False).lstrip("/").partition("#")
                    if not (ROOT / u / "index.html").is_file(): errors.append(f"menu {lang}: broken link {u}")
                    elif block and f'id="{block}"' not in read(ROOT / u / "index.html"): errors.append(f"menu {lang}: {u} has no block #{block}")
    for name in ("home.js", "home-az.js", "home-ru.js"):
        js = read(ROOT / "assets" / name)
        if 'target.closest("[data-pg]")' not in js or "target.scrollIntoView()" not in js:
            errors.append(f"assets/{name}: a link to a block inside a view would open the top of the home page")
    views = set(re.findall(r'"(\w[\w-]*)"', re.search(r"const PAGES = \[(.*?)\]", read(ROOT / "assets/home.js")).group(1)))
    for h in HOMES:
        s = read(ROOT / h)
        for _, items in GROUPS:
            for item in items:
                t = item[3]
                if t.startswith("#") and t[1:] not in views and not re.search(rf'id="{t[1:]}"[^>]*data-pg=', s):
                    errors.append(f"{h}: menu target {t} belongs to no view")
    for name in ("assets/menu.css", "assets/menu.js"):
        if not (ROOT / name).is_file(): errors.append(f"missing {name}")
    if "qm-fit" not in read(ROOT / "assets/menu.js") or "#qmenu.f3 " not in read(ROOT / "assets/menu.css"):
        errors.append("assets/menu: the menu no longer adapts to its width")
    # The product name was once lost together with the old page header. Same requirement as site-check.yml.
    landing = read(ROOT / "ai/index.html")
    for text in ("QHSEExpert AI", "/ai/app/", "Risk Assessment / JSA"):
        if text not in landing: errors.append(f"ai/index.html: required product content is missing: {text}")
    errors += ai_button_errors()
    return errors


def ai_button_errors():
    errors = []
    for f in sorted(ROOT.rglob("*")):
        rel = f.relative_to(ROOT).as_posix()
        if f.suffix not in (".html", ".js", ".py") or rel.startswith(("private/", "node_modules/", ".git/", "tools/one-off")):
            continue
        s = read(f)
        for old in OLD_AI_NAMES:
            if old in s:
                errors.append(f"{rel}: old name of the AI generator: {old}")
    for f, rel in pages():
        found = BLOCK.findall(read(f))
        if not found:
            continue
        menu, i = found[0], LANGS.index(lang_of(rel))
        button = re.search(r'<a class="qm-ai".*?</a>', menu)
        if not button or AI[0][i] not in button.group(0) or AI[1][i] not in button.group(0):
            errors.append(f"{rel}: no AI Document Generator button with a description in the header")
        elif re.search(r'href="(/az|/ru)?/ai/"', (re.findall(r'<ul id="qm-list">.*?</ul>', menu, re.S) or [""])[0]):
            errors.append(f"{rel}: the AI generator is still hidden inside a menu group")
    return errors


def main():
    if "--check" in sys.argv:
        errors = check()
        for e in errors[:40]: print("ERROR", e)
        print(f"menu check: {len(errors)} errors")
        sys.exit(1 if errors else 0)
    n = 0
    for f, rel in pages():
        s = read(f); t = apply(rel, s)
        if t != s: f.write_bytes(t.encode("utf-8")); n += 1
    print("menu written to", n, "pages")


if __name__ == "__main__":
    main()
