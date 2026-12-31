#!/usr/bin/env python3
"""The Products page (/products/, /az/products/, /ru/products/): everything the site sells, in one place.

  python3 tools/products-page.py     rebuild the three pages, then run tools/add-nav.py

tools/check-site.py fails if a page that sells something is missing here, or if a price differs
from the price on the product's own page. Add a new product to GROUPS."""
import html, json, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
LANGS = ("en", "az", "ru")
PFX = {"en": "", "az": "/az", "ru": "/ru"}
SITE = "https://qhseexpert.com"

T = {
    "title": ("Products: AI generator, ISO kits, courses, career packs",
              "Məhsullar: AI generator, ISO dəstləri, kurslar, karyera",
              "Продукты: ИИ-генератор, ISO-комплекты, курсы, карьера"),
    "desc": ("Everything QHSE Expert sells, with prices: AI Document Generator, ISO 9001, 45001 and QA/QC template kits, tender check, courses and career packs.",
             "QHSE Expert-in satdığı hər şey qiymətləri ilə: AI Sənəd Generatoru, ISO 9001, 45001 və QA/QC şablon dəstləri, tender yoxlaması, kurslar və karyera paketləri.",
             "Всё, что продаёт QHSE Expert, с ценами: ИИ-генератор документов, комплекты шаблонов ISO 9001, 45001 и QA/QC, проверка тендера, курсы и карьерные пакеты."),
    "h1": ("Products", "Məhsullar", "Продукты"),
    "lead": ("Everything you can buy from QHSE Expert, in one place.",
             "QHSE Expert-dən ala biləcəyiniz hər şey bir yerdə.",
             "Всё, что можно купить у QHSE Expert, в одном месте."),
    "home": ("Home", "Ana səhifə", "Главная"),
    "open": ("View and buy", "Bax və al", "Смотреть и купить"),
    "ask": ("Request a price", "Qiymət soruşun", "Узнать цену"),
}

# (group name, [(address, source page of the price, name, note, price, button)])
# Address "#x" is a block on the home page. A page missing in AZ or RU falls back to the English one.
GROUPS = [
    (("Software", "Proqram", "Программа"), [
        ("/ai/", "/ai/",
         ("AI Document Generator", "AI Sənəd Generatoru", "ИИ-генератор документов"),
         ("Risk assessments, method statements, registers, audits and more in Word, Excel or PDF.",
          "Risk qiymətləndirməsi, iş metodu, reyestrlər, audit və s. Word, Excel və ya PDF-də.",
          "Оценки рисков, методы работ, реестры, аудиты и другое в Word, Excel или PDF."),
         ("Free · Pro $10 · Premium $20 · Gold $80 a month", "Pulsuz · Pro $10 · Premium $20 · Gold $80 (aylıq)",
          "Бесплатно · Pro $10 · Premium $20 · Gold $80 в месяц"), "open"),
    ]),
    (("Document kits", "Sənəd dəstləri", "Комплекты документов"), [
        ("/kits/iso-9001-2015/", "/kits/iso-9001-2015/",
         ("ISO 9001:2026 kit", "ISO 9001:2026 dəsti", "Комплект ISO 9001:2026"),
         ("Quality manual, procedures, forms and registers.", "Keyfiyyət təlimatı, prosedurlar, formalar və reyestrlər.",
          "Руководство по качеству, процедуры, формы и реестры."),
         ("from $200", "$200-dan", "от $200"), "open"),
        ("/kits/iso-45001-2018/", "/kits/iso-45001-2018/",
         ("ISO 45001:2018 kit", "ISO 45001:2018 dəsti", "Комплект ISO 45001:2018"),
         ("HSE manual, policies, procedures, permits and checklists.", "SƏTƏM təlimatı, siyasətlər, prosedurlar, icazələr və yoxlama siyahıları.",
          "Руководство HSE, политики, процедуры, наряды-допуски и чек-листы."),
         ("from $200", "$200-dan", "от $200"), "open"),
        ("/kits/qaqc-kit-en-1090-iec-61439/", "/kits/qaqc-kit-en-1090-iec-61439/",
         ("QA/QC kit · EN 1090 · IEC 61439", "QA/QC dəsti · EN 1090 · IEC 61439", "Комплект QA/QC · EN 1090 · IEC 61439"),
         ("QA/QC documents for steel fabrication and switchgear assembly.", "Metal konstruksiya və elektrik lövhələri istehsalı üçün QA/QC sənədləri.",
          "Документы QA/QC для производства металлоконструкций и электрощитов."),
         ("from $200", "$200-dan", "от $200"), "open"),
        ("/kits/integrated-ims-kit-iso-9001-14001-45001/", "/kits/integrated-ims-kit-iso-9001-14001-45001/",
         ("Integrated IMS kit · ISO 9001 · 14001 · 45001", "İnteqrasiya olunmuş IMS dəsti · ISO 9001 · 14001 · 45001",
          "Комплект ИСМ · ISO 9001 · 14001 · 45001"),
         ("All standards and QA/QC in one package.", "Bütün standartlar və QA/QC bir paketdə.", "Все стандарты и QA/QC в одном пакете."),
         ("$400", "$400", "$400"), "open"),
        ("#kits", "home-kits",
         ("Bundle: ISO 9001 + ISO 45001", "Dəst: ISO 9001 + ISO 45001", "Набор: ISO 9001 + ISO 45001"),
         ("Both kits with a common document structure.", "Ümumi sənəd quruluşu ilə hər iki dəst.", "Оба комплекта с общей структурой документов."),
         ("$300", "$300", "$300"), "open"),
    ]),
    (("Tenders", "Tenderlər", "Тендеры"), [
        ("/win-tender/", "/win-tender/",
         ("Win the Tender: gap analysis", "Tender: çatışmazlıqların təhlili", "Тендер: анализ пробелов"),
         ("We show what is missing in your bid documents before the client does.",
          "Tender sənədlərinizdə nəyin çatışmadığını sifarişçidən əvvəl göstəririk.",
          "Покажем, чего не хватает в тендерных документах, раньше заказчика."),
         ("$50", "$50", "$50"), "open"),
    ]),
    (("Training", "Təlim", "Обучение"), [
        ("#training", "home-training",
         ("Online courses with certificate", "Sertifikatlı onlayn kurslar", "Онлайн-курсы с сертификатом"),
         ("Study and take the exam free; pay for the numbered certificate.", "Təhsil və imtahan pulsuzdur; nömrəli sertifikat üçün ödəyirsiniz.",
          "Учёба и экзамен бесплатны; платите за именной номерной сертификат."),
         ("Certificate $20", "Sertifikat $20", "Сертификат $20"), "open"),
        ("#team-training", "home-training",
         ("Team training for employers", "İşəgötürənlər üçün komanda təlimi", "Обучение команд для работодателей"),
         ("Your whole team takes the online courses at the same time.", "Bütün komandanız onlayn kursları eyni vaxtda keçir.",
          "Вся команда проходит онлайн-курсы одновременно."),
         ("$20 per certificate", "Hər sertifikat $20", "$20 за сертификат"), "open"),
    ]),
    (("Career", "Karyera", "Карьера"), [
        ("/career/", "/career/",
         ("Career Hub: interview packs and books", "Karyera: müsahibə paketləri və kitablar", "Карьера: пакеты для собеседований и книги"),
         ("Interview packs, career books and handbooks for HSE and quality professionals, in English.",
          "SƏTƏM və keyfiyyət mütəxəssisləri üçün müsahibə paketləri, karyera kitabları və vəsaitlər (ingiliscə).",
          "Пакеты для собеседований, книги о карьере и пособия для специалистов HSE и качества (на английском)."),
         ("$10 to $18", "$10 – $18", "от $10 до $18"), "open"),
    ]),
    (("Services and films", "Xidmətlər və filmlər", "Услуги и фильмы"), [
        ("/services/", "/services/",
         ("Consulting, ISO certification and tender documents", "Konsaltinq, ISO sertifikasiyası və tender sənədləri",
          "Консалтинг, сертификация ISO и тендерная документация"),
         ("We build and audit HSE and quality systems for your company.", "Şirkətiniz üçün SƏTƏM və keyfiyyət sistemləri qurur və audit edirik.",
          "Строим и проверяем системы HSE и качества для вашей компании."),
         ("Quote on request", "Qiymət sorğu ilə", "Цена по запросу"), "ask"),
        ("#safetoon", "home-safetoon",
         ("SafeToon: a safety film for your site", "SafeToon: obyektiniz üçün təhlükəsizlik filmi", "SafeToon: фильм по безопасности для вашего объекта"),
         ("A short animated film for toolbox talks and inductions.", "Toolbox talk və ilkin təlimat üçün qısa animasiya filmi.",
          "Короткий анимационный фильм для инструктажей."),
         ("Quote on request", "Qiymət sorğu ilə", "Цена по запросу"), "ask"),
    ]),
]

CSS = (".pr-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:16px;margin:12px 0 8px}"
       ".pr{display:flex;flex-direction:column;border:1px solid #ECE9E2;border-radius:20px;padding:20px;background:#fff;box-shadow:0 8px 24px rgba(11,12,14,.07)}"
       ".pr h3{margin:0 0 6px!important;font-size:18px;line-height:1.3}.pr p{margin:0 0 12px;font-size:15px}"
       ".pr .price{margin-top:auto;font-weight:800;font-size:17px;color:#0B0C0E;margin-bottom:10px}"
       ".pr .btn{align-self:flex-start;margin:0 0 9px}")


def address(target, lang):
    if target.startswith("#"):
        return f"{PFX[lang]}/{target}"
    if PFX[lang] and (ROOT / (PFX[lang] + target).strip("/") / "index.html").is_file():
        return PFX[lang] + target
    return target


def source(target, lang):
    """The file that states the price of a product in this language."""
    if target.startswith("home-"):
        return f"assets/home{'' if lang == 'en' else '-' + lang}.js"
    return (address(target, lang).strip("/") + "/index.html").lstrip("/")


def build(lang):
    i = LANGS.index(lang)
    t = {k: v[i] for k, v in T.items()}
    e = html.escape
    url = f"{SITE}{PFX[lang]}/products/"
    s = (ROOT / (PFX[lang] + "/services/index.html").lstrip("/")).read_text(encoding="utf-8")
    body = f'<nav class="meta"><a href="{PFX[lang]}/">{t["home"]}</a> › <a href="{PFX[lang]}/products/">{t["h1"]}</a></nav>'
    body += f'<article class="pg"><style>{CSS}</style><h1>{t["h1"]}</h1><p>{t["lead"]}</p>'
    for names, items in GROUPS:
        body += f'<h2>{e(names[i])}</h2><div class="pr-g">'
        for target, src, name, note, price, button in items:
            body += (f'<section class="pr" data-src="{source(src, lang)}" data-to="{target}"><h3>{e(name[i])}</h3><p>{e(note[i])}</p>'
                     f'<div class="price">{e(price[i])}</div><a class="btn" href="{address(target, lang)}">{t[button]}</a></section>')
        body += "</div>"
    body += "</article>"
    crumbs = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": t["home"], "item": f"{SITE}{PFX[lang]}/"},
        {"@type": "ListItem", "position": 2, "name": t["h1"], "item": url}]}
    s = re.sub(r"<main\b[^>]*>.*</main>", lambda m: f'<main id="main">{body}</main>', s, count=1, flags=re.S)
    s = re.sub(r"<title>.*?</title>", lambda m: f"<title>{e(t['title'])}</title>", s, count=1, flags=re.S)
    for attr, value in (('name="description"', t["desc"]), ('property="og:title"', t["title"]),
                        ('property="og:description"', t["desc"]), ('property="og:url"', url)):
        s = re.sub(rf'(<meta {attr} content=")[^"]*(")', lambda m: m.group(1) + e(value) + m.group(2), s, count=1)
    s = re.sub(r'(<link rel="(?:canonical|alternate)"[^>]*href="https://qhseexpert\.com(?:/az|/ru)?)/services/"', r'\1/products/"', s)
    s = re.sub(r'<script type="application/ld\+json">.*?</script>',
               lambda m: f'<script type="application/ld+json">{json.dumps([crumbs], ensure_ascii=False, separators=(",", ":"))}</script>', s, count=1, flags=re.S)
    out = ROOT / (PFX[lang] + "/products/index.html").lstrip("/")
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_bytes(s.encode("utf-8"))


# Pages that only mention a product in an article or a list; they are not products themselves.
MENTIONS = ("guides/", "jobs/", "iso-9001-documents/", "iso-45001-documents/", "services/", "tools/", "private/", "ai/app/")


def check():
    errors = []
    for lang in LANGS:
        rel = (PFX[lang] + "/products/index.html").lstrip("/")
        if not (ROOT / rel).is_file():
            errors.append(f"{rel}: the Products page is missing (run tools/products-page.py)")
            continue
        page = (ROOT / rel).read_text(encoding="utf-8")
        cards = re.findall(r'<section class="pr" data-src="([^"]+)" data-to="([^"]+)">(.*?)</section>', page, re.S)
        listed = {to for _, to, _ in cards}
        # Every page with a payment button is a product (or belongs to one) and must be on the Products page.
        for f in sorted(ROOT.rglob("index.html")):
            p = f.relative_to(ROOT).as_posix()
            bare = re.sub(r"^(az|ru)/", "", p)
            own = p if lang == "en" or not (ROOT / lang / bare).is_file() else f"{lang}/{bare}"
            if p != own:  # an English-only page must be listed in every language
                continue
            if bare.startswith(MENTIONS) or bare == "index.html":
                continue
            if "https://buy.polar.sh/" in f.read_text(encoding="utf-8") and "/" + bare[: -len("index.html")] not in listed:
                errors.append(f"{rel}: a page that sells something is not on the Products page: {p}")
        for src, to, text in cards:
            if not (ROOT / src).is_file():
                errors.append(f"{rel}: {to}: no source page {src}")
                continue
            price = re.search(r'<div class="price">(.*?)</div>', text, re.S)[1]
            known = (ROOT / src).read_text(encoding="utf-8")
            for n in re.findall(r"\$(\d+)", price):
                if not re.search(rf"\${n}(?!\d)|(?<!\d){n} \$", known):
                    errors.append(f"{rel}: {to}: price ${n} is not the price on {src}")
        ai = next((t for _, to, t in cards if to == "/ai/"), "")
        app = (ROOT / "ai/app/index.html").read_text(encoding="utf-8")
        for n in re.findall(r'\["\w+","[^"]*","\$([1-9]\d*)', (re.search(r"const PLAN_CARDS=\[(.*)\];", app) or [0, ""])[1]):
            if f"${n}" not in ai:
                errors.append(f"{rel}: the AI plan for ${n} is not shown")
        menu = re.search(r"<!--qmenu-->(.*?)<!--/qmenu-->", page, re.S)
        if not menu or f'href="{PFX[lang]}/products/"' not in menu[1]:
            errors.append(f"{rel}: the menu has no link to Products")
    return errors


if __name__ == "__main__":
    for lang in LANGS:
        build(lang)
    print("Products pages written")
