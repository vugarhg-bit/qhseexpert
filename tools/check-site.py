#!/usr/bin/env python3
"""Static site checks: title/description length, canonical, H1, JSON-LD validity, internal links."""
import json, os, re, sys
from html.parser import HTMLParser
from urllib.parse import urlparse
from xml.etree import ElementTree

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
SKIP_DIRS = {".git", "tools", "private", "node_modules", "samples", "verify", "portal"}
errors, warnings = [], []


class P(HTMLParser):
    def __init__(self):
        super().__init__()
        self.title = ""; self.in_title = False; self.desc = None; self.canon = None
        self.lang = None; self.alternates = []
        self.h1 = 0; self.ld = []; self.in_ld = False; self.links = []; self.noindex = False; self.redirect = False

    def handle_starttag(self, t, a):
        a = dict(a)
        if t == "html": self.lang = a.get("lang")
        elif t == "title": self.in_title = True
        elif t == "meta" and a.get("name") == "description": self.desc = a.get("content", "")
        elif t == "meta" and a.get("name") == "robots" and "noindex" in a.get("content", ""): self.noindex = True
        elif t == "meta" and a.get("http-equiv") == "refresh": self.redirect = True
        elif t == "link" and a.get("rel") == "canonical": self.canon = a.get("href")
        elif t == "link" and a.get("rel") == "alternate" and a.get("hreflang"):
            self.alternates.append((a.get("hreflang"), a.get("href", "")))
        elif t == "h1": self.h1 += 1
        elif t == "script" and a.get("type") == "application/ld+json": self.in_ld = True; self.ld.append("")
        elif t == "a" and a.get("href"): self.links.append(a["href"])

    def handle_endtag(self, t):
        if t == "title": self.in_title = False
        if t == "script": self.in_ld = False

    def handle_data(self, d):
        if self.in_title: self.title += d
        if self.in_ld: self.ld[-1] += d


def pages():
    for d, ds, fs in os.walk(ROOT):
        rel = os.path.relpath(d, ROOT)
        ds[:] = [x for x in ds if not (rel == "." and x in SKIP_DIRS) and x != ".git"]
        if "index.html" in fs:
            yield os.path.join(d, "index.html"), ("/" if rel == "." else "/" + rel.replace(os.sep, "/") + "/")


def exists(path):
    p = os.path.join(ROOT, path.lstrip("/"))
    return os.path.exists(p) or os.path.exists(os.path.join(p, "index.html"))


# Keep the large homepage application outside HTML so it can be cached separately.
for home, bundle in {
    "index.html": "/assets/home.js",
    "az/index.html": "/assets/home-az.js",
    "ru/index.html": "/assets/home-ru.js",
}.items():
    fpath = os.path.join(ROOT, home)
    html = open(fpath, encoding="utf-8", errors="ignore").read() if os.path.isfile(fpath) else ""
    if bundle not in html:
        errors.append(f"/{home}: missing external homepage bundle {bundle}")
    if "/* ===== CONTENT:" in html:
        errors.append(f"/{home}: large homepage script is still inline")
    if not os.path.isfile(os.path.join(ROOT, bundle.lstrip("/"))):
        errors.append(f"/{home}: referenced homepage bundle does not exist")

n = 0
seen_titles = {}
for f, url in pages():
    n += 1
    raw = open(f, encoding="utf-8", errors="ignore").read()
    p = P(); p.feed(raw)
    if p.noindex or p.redirect: continue
    if not p.lang: errors.append(f"{url}: missing html lang attribute")
    elif p.lang not in {"en", "az", "ru", "tr"}: warnings.append(f"{url}: unusual html lang={p.lang}")
    if len(raw.encode("utf-8")) > 300_000:
        warnings.append(f"{url}: HTML is larger than 300 KB ({len(raw.encode('utf-8')) // 1024} KB); review inline assets")
    t = p.title.strip()
    if t:
        key = re.sub(r"\\s+", " ", t).casefold()
        if key in seen_titles: warnings.append(f"{url}: duplicate title also used by {seen_titles[key]}")
        else: seen_titles[key] = url
    if not t: errors.append(f"{url}: no <title>")
    elif len(t) > 100: warnings.append(f"{url}: title {len(t)} chars")
    if not p.desc: errors.append(f"{url}: no meta description")
    elif len(p.desc) > 160: warnings.append(f"{url}: description {len(p.desc)} chars")
    if not p.canon: errors.append(f"{url}: no canonical")
    elif not p.canon.startswith("https://qhseexpert.com/"):
        errors.append(f"{url}: canonical must use https://qhseexpert.com (found {p.canon})")
    if p.h1 != 1: warnings.append(f"{url}: {p.h1} H1 tags")
    if p.alternates:
        langs = [x[0] for x in p.alternates]
        if len(langs) != len(set(langs)): errors.append(f"{url}: duplicate hreflang values")
        if p.canon and not any(href == p.canon for _, href in p.alternates):
            warnings.append(f"{url}: hreflang set does not include its canonical URL")
        if "x-default" not in langs: warnings.append(f"{url}: hreflang set has no x-default")
        for lang, href in p.alternates:
            if lang not in {"en", "az", "ru", "tr", "x-default"}: warnings.append(f"{url}: unsupported hreflang value {lang}")
            if not href.startswith("https://qhseexpert.com/"):
                errors.append(f"{url}: hreflang URL uses a non-canonical host: {href}")
    for blob in p.ld:
        try: json.loads(blob)
        except Exception as e: errors.append(f"{url}: invalid JSON-LD ({e})")
    for h in p.links:
        if h.startswith("//") and "." not in h[2:].split("/")[0]:
            errors.append(f"{url}: protocol-relative link to a host without a dot: {h}"); continue
        if re.match(r"^(https?:|mailto:|tel:|#|javascript:|data:|//)", h): continue
        h = h.split("#")[0].split("?")[0]
        if not h: continue
        tgt = h if h.startswith("/") else os.path.normpath(os.path.join(url, h)).replace(os.sep, "/")
        if not exists(tgt): errors.append(f"{url}: broken link {h}")

# Validate that language-homepage fallback copy survives the SEO build.
for lang, phrases in {
    "az": ["Onlayn təlim və sertifikatlaşdırma", "SƏTƏM, QMS və QAQC şablon dəstləri"],
    "ru": ["Онлайн-обучение и сертификация", "Комплекты шаблонов HSE, QMS и QAQC"],
}.items():
    f = os.path.join(ROOT, lang, "index.html")
    if not os.path.isfile(f):
        errors.append(f"/{lang}/: missing localized homepage")
        continue
    html = open(f, encoding="utf-8", errors="ignore").read()
    for phrase in phrases:
        if phrase not in html:
            errors.append(f"/{lang}/: localized fallback phrase missing: {phrase}")

# Keep product counts consistent with the published kits in all languages.
for f, phrases in {
    "iso-9001-documents/index.html": ["106 documents", "17 procedures"],
    "az/iso-9001-documents/index.html": ["106 sənəd", "17 prosedur"],
    "ru/iso-9001-documents/index.html": ["106 документов", "17 процедур"],
    "iso-45001-documents/index.html": ["127 editable HSE documents"],
    "az/iso-45001-documents/index.html": ["127 redaktə edilə bilən SƏTƏM sənədi"],
    "ru/iso-45001-documents/index.html": ["127 редактируемых документов HSE"],
}.items():
    p = os.path.join(ROOT, f)
    if not os.path.isfile(p):
        errors.append(f"{f}: generated SEO landing page missing")
        continue
    html = open(p, encoding="utf-8", errors="ignore").read()
    for phrase in phrases:
        if phrase not in html:
            errors.append(f"{f}: expected product detail missing: {phrase}")

# Protect the customer-facing training offer from certificate-price ambiguity.
for f, required in {
    "hse-training-baku/index.html": ["Free Courses, Optional Certificate", "costs $20" ],
    "az/hse-training-baku/index.html": ["pulsuz kurslar", "20 ABŞ dollarıdır" ],
    "ru/hse-training-baku/index.html": ["бесплатные курсы", "$20" ],
    "free-hse-courses/index.html": ["Optional Certificate", "$20" ],
    "az/free-hse-courses/index.html": ["istəyə görə", "20 $" ],
    "ru/free-hse-courses/index.html": ["по желанию", "$20" ],
}.items():
    fpath = os.path.join(ROOT, f)
    if not os.path.isfile(fpath):
        errors.append(f"{f}: expected training landing page missing")
        continue
    html = open(fpath, encoding="utf-8", errors="ignore").read().casefold()
    for phrase in required:
        if phrase.casefold() not in html:
            errors.append(f"{f}: training offer phrase missing: {phrase}")

# Keep the main service pages connected to independently described project evidence.
for f in ["hse-consultancy-baku/index.html", 
          "hse-training-baku/index.html", "hse-inspection-baku/index.html",
          "hse-staffing-azerbaijan/index.html", "qaqc-inspection-baku/index.html"]:
    fpath = os.path.join(ROOT, f)
    if os.path.isfile(fpath):
        html = open(fpath, encoding="utf-8", errors="ignore").read()
        if "/services/" not in html:
            errors.append(f"{f}: missing link to projects and experience")

# Validate every sitemap URL against a real, indexable page and its canonical.
sitemap = os.path.join(ROOT, "sitemap.xml")
if os.path.exists(sitemap):
    try:
        xml = ElementTree.parse(sitemap).getroot()
        ns = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}
        locs = [e.text.strip() for e in xml.findall(".//sm:loc", ns) if e.text]
        if len(locs) != len(set(locs)):
            errors.append("sitemap.xml: duplicate URL entries")
        for loc in locs:
            u = urlparse(loc)
            if u.scheme != "https" or u.netloc != "qhseexpert.com":
                errors.append(f"sitemap.xml: non-canonical host or scheme: {loc}")
                continue
            rel = u.path.lstrip("/")
            if not rel:
                rel = "index.html"
            elif rel.endswith("/"):
                rel += "index.html"
            target = os.path.join(ROOT, rel)
            if not os.path.isfile(target):
                errors.append(f"sitemap.xml: URL has no matching HTML file: {loc}")
                continue
            p = P()
            p.feed(open(target, encoding="utf-8", errors="ignore").read())
            if p.noindex or p.redirect:
                errors.append(f"sitemap.xml: noindex page included: {loc}")
            if p.canon != loc:
                errors.append(f"sitemap.xml: canonical mismatch for {loc} (found {p.canon})")
    except Exception as e:
        errors.append(f"sitemap.xml: could not be parsed ({e})")
else:
    errors.append("sitemap.xml: missing")

# The ready-made document kits must stay reachable from the main menu of every home page.
# (The menu link was lost in a redesign and the kit pages looked deleted.)
for f in ["index.html", "az/index.html", "ru/index.html"]:
    html = open(os.path.join(ROOT, f), encoding="utf-8", errors="ignore").read()
    menu = re.search(r'<!--qmenu-->(.*?)<!--/qmenu-->', html, re.S)
    if not menu or 'href="#kits"' not in menu.group(1):
        errors.append(f"{f}: main menu has no link to the document kits (#kits)")
    if 'id="kits"' not in html:
        errors.append(f"{f}: document kits section (#kits) is missing")
    for kit in ["iso-9001-2015", "iso-45001-2018", "qaqc-kit-en-1090-iec-61439", "integrated-ims-kit-iso-9001-14001-45001"]:
        page = os.path.join(ROOT, os.path.dirname(f), "kits", kit, "index.html")
        if not os.path.isfile(page) or 'http-equiv="refresh"' in open(page, encoding="utf-8", errors="ignore").read():
            errors.append(f"{f}: kit page is missing or redirected: {kit}")
# Every page that sells something must be reachable from the menu of all three home pages.
# (The tender page was published with no link from the home pages.)
for f in ["index.html", "az/index.html", "ru/index.html"]:
    html = open(os.path.join(ROOT, f), encoding="utf-8", errors="ignore").read()
    menu = re.search(r'<!--qmenu-->(.*?)<!--/qmenu-->', html, re.S)
    for product in ["/win-tender/", "/career/"]:
        if not menu or not re.search(r'href="(/az|/ru)?' + product + '"', menu.group(1)):
            errors.append(f"{f}: main menu has no link to {product}")
# The tender form takes client files, so the privacy policy must cover them in every language.
privacy = open(os.path.join(ROOT, "privacy", "index.html"), encoding="utf-8").read()
for lang in ["en", "ru", "az"]:
    article = re.search(r'<article lang="' + lang + r'".*?</article>', privacy, re.S)
    if not article or 'href="/win-tender/"' not in article.group(0) or "Resend" not in article.group(0):
        errors.append(f"privacy/index.html ({lang}): no paragraph about tender files and the mail provider")
# 02.01.2027: QHSE Jobs & Talent takes CVs. The consent, the privacy text and the "no age, gender, photo or
# nationality" rule must stay on the form pages, and the menu of every home page must lead there.
has_jobs = re.search(r"\bJOBS\s*=\s*\[\s*\{", open(os.path.join(ROOT, "assets/home.js"), encoding="utf-8").read())
for lang, pre in (("en", ""), ("az", "az/"), ("ru", "ru/")):
    for kind in ("candidates", "employers"):
        p = os.path.join(ROOT, pre + f"talent/{kind}/index.html")
        page = open(p, encoding="utf-8").read() if os.path.isfile(p) else ""
        forms = re.findall(r"<form\b.*?</form>", page, re.S)
        want = "candidate" if kind == "candidates" else "employer"
        if len(forms) != 1 or f'name="kind" value="{want}"' not in forms[0]: errors.append(f"{pre}talent/{kind}/: needs its own {want} form")
        for form in forms:
            if not re.search(r'name="consent" value="yes" required', form) or 'href="/privacy/"' not in form:
                errors.append(f"{pre}talent/{kind}/: a form without required consent and privacy link")
            if re.search(r'name="(age|birth\w*|dob|gender|sex|photo|nationality)"', form, re.I):
                errors.append(f"{pre}talent/{kind}/: a form asks for age, gender, photo or nationality")
        if "/functions/v1/talent-apply" not in page: errors.append(f"{pre}talent/{kind}/: the form is not connected")
        home = open(os.path.join(ROOT, pre + "index.html"), encoding="utf-8").read()
        menu = re.search(r"<!--qmenu-->(.*?)<!--/qmenu-->", home, re.S)
        if not menu or f'href="/{pre}talent/{kind}/"' not in menu[1]: errors.append(f"{pre}index.html: main menu has no link to talent/{kind}/")
    article = re.search(r'<article lang="' + lang + r'".*?</article>', privacy, re.S)
    if not article or 'href="/talent/"' not in article.group(0) or "24" not in article.group(0):
        errors.append(f"privacy/index.html ({lang}): no paragraph about CVs and how long they are kept")
    # Owner's rule (02.01.2027): vacancies are inside "For Candidates" and nowhere else; old addresses redirect.
    p = os.path.join(ROOT, pre + "talent/candidates/index.html")
    page = open(p, encoding="utf-8").read() if os.path.isfile(p) else ""
    inside = re.search(r"<!--vacancies-->(.*?)<!--/vacancies-->", page, re.S)
    if not inside or 'id="vacancies"' not in inside[1]: errors.append(f"{pre}talent/candidates/: no vacancies section")
    elif has_jobs and 'class="job2"' not in inside[1]: errors.append(f"{pre}talent/candidates/: the vacancies are missing")
    old = os.path.join(ROOT, pre + "jobs/index.html")
    if os.path.isfile(old):
        text = open(old, encoding="utf-8").read()
        if 'http-equiv="refresh"' not in text or f"url=/{pre}talent/candidates/#vacancies" not in text:
            errors.append(f"{pre}jobs/: must only redirect to For Candidates")
    else:
        errors.append(f"{pre}jobs/: the old address is broken (it must redirect to For Candidates)")
for d, ds, fs in os.walk(ROOT):
    ds[:] = [x for x in ds if x not in {".git", "tools", "private", "node_modules"}]
    for name in fs:
        if not name.endswith(".html"): continue
        rel = os.path.relpath(os.path.join(d, name), ROOT).replace(os.sep, "/")
        text = open(os.path.join(ROOT, rel), encoding="utf-8", errors="ignore").read()
        if 'class="job2"' in text and not re.match(r"(az/|ru/)?talent/candidates/([a-z-]+/)?index\.html$", rel):
            errors.append(f"{rel}: vacancies are listed outside For Candidates")
        menu = re.search(r"<!--qmenu-->(.*?)<!--/qmenu-->", text, re.S)
        if menu and re.search(r'href="[^"]*(#jobs|/jobs/)"', menu[1]): errors.append(f"{rel}: the menu still leads to the old vacancies address")
banners = open(os.path.join(ROOT, "assets/promo-banners.js"), encoding="utf-8").read()
if '"/jobs/' in banners or "'/jobs/" in banners or "/talent/candidates/" not in banners:
    errors.append("assets/promo-banners.js: the home banners do not read vacancies from For Candidates")
if 'require("./vacancies.js").move(' not in open(os.path.join(ROOT, "tools/build-pages.js"), encoding="utf-8").read():
    errors.append("tools/build-pages.js: a new build would put vacancies back at /jobs/")
# 02.01.2027: 200 vacancies in one long list buried the CV form; filters, short list and "send your CV" must stay.
for pre in ("", "az/", "ru/"):
    page = open(os.path.join(ROOT, pre + "talent/candidates/index.html"), encoding="utf-8").read()
    if 'class="job2"' in page and '<script src="/assets/vacancies-ui.js" defer>' not in page:
        errors.append(f"{pre}talent/candidates/: vacancy filters and CV buttons are not loaded")
    form = (re.findall(r"<form\b.*?</form>", page, re.S) or [""])[0]
    if "<details" in form and not 0 <= form.find('name="cv"') < form.find("<details"):
        errors.append(f"{pre}talent/candidates/: the CV field is hidden below the optional details")
    elif "<details" not in form:
        errors.append(f"{pre}talent/candidates/: the candidate form is long again (optional fields not folded)")
# 02.01.2027: country pages "HSE jobs in ..." are part of For Candidates and must match its list (never stale).
COUNTRY_PAGES = {"azerbaijan": "Azerbaijan", "united-arab-emirates": "United Arab Emirates", "saudi-arabia": "Saudi Arabia", "qatar": "Qatar",
                 "kazakhstan": "Kazakhstan", "kuwait": "Kuwait", "oman": "Oman", "united-kingdom": "United Kingdom"}
COUNTRY_ALIAS = {"uae": "United Arab Emirates", "u.a.e.": "United Arab Emirates", "ksa": "Saudi Arabia", "uk": "United Kingdom", "u.k.": "United Kingdom"}
def job_cards(html):
    return re.findall(r'<article class="job2">.*?</article>', html, re.S)
def job_country(card):
    where = re.search(r'<p class="jco">.*?<span>([^<]*)</span>', card, re.S)
    name = where[1].split(",")[-1].strip() if where else ""
    return COUNTRY_ALIAS.get(name.lower(), name)
site_map = open(os.path.join(ROOT, "sitemap.xml"), encoding="utf-8").read()
for pre in ("", "az/", "ru/"):
    main_page = open(os.path.join(ROOT, pre + "talent/candidates/index.html"), encoding="utf-8").read()
    inside = re.search(r"<!--vacancies-->(.*?)<!--/vacancies-->", main_page, re.S)
    cards = job_cards(inside[1]) if inside else []
    for slug, country in COUNTRY_PAGES.items():
        url = f"{pre}talent/candidates/{slug}/"
        if f'href="/{url}"' not in main_page: errors.append(f"{pre}talent/candidates/: no link to {url}")
        if f"https://qhseexpert.com/{url}<" not in site_map: errors.append(f"sitemap.xml: {url} is missing")
        p = os.path.join(ROOT, url, "index.html")
        if not os.path.isfile(p):
            errors.append(f"{url}: the country page is missing"); continue
        page = open(p, encoding="utf-8").read()
        if job_cards(page) != [c for c in cards if job_country(c) == country]:
            errors.append(f"{url}: does not match the vacancy list (run node tools/build-pages.js and commit talent/)")
        if f'<link rel="canonical" href="https://qhseexpert.com/{url}">' not in page: errors.append(f"{url}: wrong canonical address")
        if f'href="/{pre}talent/candidates/#register"' not in page or "talent-apply" in page: errors.append(f"{url}: must send CVs to the form on For Candidates")
        if job_cards(page) and 'id="jbModal"' not in page: errors.append(f"{url}: the Apply button does nothing")
if 'require("./countries.js").countries(' not in open(os.path.join(ROOT, "tools/build-pages.js"), encoding="utf-8").read():
    errors.append("tools/build-pages.js: the country pages would not be rebuilt")
owner_page = open(os.path.join(ROOT, "talent/admin/index.html"), encoding="utf-8").read()
if 'id="li-post"' not in owner_page or "/assets/linkedin-post.js" not in owner_page or not os.path.isfile(os.path.join(ROOT, "assets/linkedin-post.js")):
    errors.append("talent/admin/: the weekly LinkedIn text is gone")
ui = os.path.join(ROOT, "assets/vacancies-ui.js")
ui = open(ui, encoding="utf-8").read() if os.path.isfile(ui) else ""
if "var STEP = 20" not in ui or "jxcv" not in ui or "W.country" not in ui or "var ALIAS" not in ui:
    errors.append("assets/vacancies-ui.js: filters, 20 at a time, one name per country or the CV button are gone")
# The private applications page stays private: noindex, not in the sitemap or the menu, no data inside the file.
admin = os.path.join(ROOT, "talent/admin/index.html")
admin = open(admin, encoding="utf-8").read() if os.path.isfile(admin) else ""
if "noindex" not in admin or "/functions/v1/talent-admin" not in admin or re.search(r"innerHTML|insertAdjacentHTML|document\.write", admin):
    errors.append("talent/admin/: must exist, stay noindex and insert data as text only")
if "/talent/admin/" in open(os.path.join(ROOT, "sitemap.xml"), encoding="utf-8").read():
    errors.append("sitemap.xml: the private page is listed")
# 02.01.2027: the matching agent. The consent page must not be tracked or indexed and answers only on a click;
# the privacy policy and the candidate pages must say that a profile without name or CV goes out automatically.
consent = os.path.join(ROOT, "talent/consent/index.html")
consent = open(consent, encoding="utf-8").read() if os.path.isfile(consent) else ""
if "noindex" not in consent or "no-referrer" not in consent or "/functions/v1/talent-consent" not in consent or "location.hash" not in consent:
    errors.append("talent/consent/: must exist, stay noindex, keep the secret after # and call talent-consent")
if re.search(r"goatcounter|track\.js|innerHTML|insertAdjacentHTML|document\.write|location\.search", consent):
    errors.append("talent/consent/: no visit counter, no secret in the query, text only as text")
if "/talent/consent/" in open(os.path.join(ROOT, "sitemap.xml"), encoding="utf-8").read():
    errors.append("sitemap.xml: the consent page is listed")
if '"verify"' not in admin and "action: \"verify\"" not in admin:
    errors.append("talent/admin/: the employer can no longer be confirmed")
for lang, pre, said, short in (("en", "", "short profiles without name, contacts or CV", "without your name, contacts or CV"),
                              ("ru", "ru/", "краткими профилями без имени, контактов и CV", "без имени, контактов и CV"),
                              ("az", "az/", "CV olmayan qısa profillərlə", "CV olmayan qısa profil")):
    article = re.search(r'<article lang="' + lang + r'".*?</article>', privacy, re.S)
    if not article or said not in article.group(0):
        errors.append(f"privacy/index.html ({lang}): does not say what an employer gets automatically")
    p = os.path.join(ROOT, pre + "talent/candidates/index.html")
    if short not in (open(p, encoding="utf-8").read() if os.path.isfile(p) else ""):
        errors.append(f"{pre}talent/candidates/: 'Who sees my CV' does not mention the short profile")
# 02.01.2027: the agent runs by itself. The English level, the counting of form steps, the Career Hub link, self-delete,
# the cabinet's outcomes and letter limit must stay, and the privacy text must not promise a person decides each time.
for lang, pre in (("en", ""), ("az", "az/"), ("ru", "ru/")):
    for kind in ("candidates", "employers"):
        p = os.path.join(ROOT, pre + f"talent/{kind}/index.html")
        page = open(p, encoding="utf-8").read() if os.path.isfile(p) else ""
        if 'name="english"' not in page: errors.append(f"{pre}talent/{kind}/: the English level field is gone")
        if 'count("sent")' not in page or 'count("start")' not in page: errors.append(f"{pre}talent/{kind}/: form steps are not counted")
    p = os.path.join(ROOT, pre + "career/index.html")
    if f'href="/{pre}talent/candidates/#register"' not in (open(p, encoding="utf-8").read() if os.path.isfile(p) else ""):
        errors.append(f"{pre}career/: no link to the CV form")
if re.search(r"a person decides on every introduction|о каждом знакомстве решает человек|hər tanışlıq barədə insan qərar verir", privacy):
    errors.append("privacy/index.html: says a person decides on every introduction, which is no longer true")
if 'answer("delete")' not in consent: errors.append("talent/consent/: a person can no longer delete their data")
for mark in ('action: "outcome"', 'id="limit"', 'id="li-post"'):
    if mark not in admin: errors.append(f"talent/admin/: {mark} is gone")
# Owner's rule (30.12.2026): the shop window never says anything that makes us look unfinished or unsure.
# Such terms live in /terms/ and /privacy/. The checkout tick box and the certificate itself (training/, claim/,
# assets/cert.js) keep their certificate note, so those are not scanned.
# 02.01.2027: the owner asked for the AI CV Builder banner (running line, AI icon, link) on the three home pages.
for home, words in (("index.html", "Your CV, designed by AI."), ("az/index.html", "süni intellektin dizaynı"), ("ru/index.html", "с дизайном от ИИ")):
    text = open(home, encoding="utf-8").read()
    box = re.search(r'<aside class="cvp".*?</aside>', text, re.S)
    if not box or 'href="https://aicareerplatform.com/cv/"' not in box.group(0) or "AI CV Builder</h2>" not in box.group(0) or "cvp-ticker" not in box.group(0) or words not in box.group(0) or "ATS-friendly" not in box.group(0) and "ATS-ə uyğun" not in box.group(0):
        errors.append(f"{home}: the AI CV Builder banner is missing or not in the language of the page")

WEAK = re.compile("|".join([
    r"\bbeta\b", r"бета-|\bбета\b", r"\bpilot (course|kurs)\b", r"пилотн", r"planned module",
    r"\bAI draft\b", r"editable draft", r"drafts? for review", r"черновик делает", r"редактируемый черновик", r"redaktə olunan layihə",
    r"not an? accredited", r"акредит|не аккредит", r"akkreditə olunmuş (ixtisas )?(sənədi )?deyil",
    r"may not be complete", r"may be incomplete", r"can miss a part", r"not checked on site", r"were not checked",
    r"review (it|every|all)\b[^.\"<]{0,40}before", r"check (it|every page) before", r"always verify",
    r"opening soon", r"скоро открытие", r"expert library", r"not a certification audit", r"not legal advice",
    r"check that it fits", r"does not replace them", r"responsible document draft",
]), re.I)
SHOP_SKIP = {".git", "tools", "private", "node_modules", "terms", "privacy", "training", "claim", "jobs", "tests", "assets", "documents", "guides"}
def own_text(t):
    return re.sub(r"<!--vacancies-->.*?<!--/vacancies-->", " ", t, flags=re.S)

shop = ["assets/home.js", "assets/home-az.js", "assets/home-ru.js"]
for d, ds, fs in os.walk(ROOT):
    ds[:] = [x for x in ds if x not in SHOP_SKIP]
    for name in fs:
        rel = os.path.relpath(os.path.join(d, name), ROOT).replace(os.sep, "/")
        if name.endswith(".html") or (name.endswith(".js") and rel.startswith(("ai/app/", "functions/api/ai/"))):
            shop.append(rel)
for rel in shop:
    if rel.endswith("/doc-guard.js"):  # it lists the wording it strips from documents
        continue
    text = own_text(open(os.path.join(ROOT, rel), encoding="utf-8", errors="ignore").read())
    for m in WEAK.finditer(text):
        errors.append(f"{rel}: self-damaging wording: {text[max(0, m.start() - 40):m.end() + 40]!r}")
# Owner's rule (01.01.2027): nothing on the site may be out of date. The text written into a home page
# (seen by search engines and before the script runs) must be the text its script shows, and no
# copyright line may carry a year that silently goes stale.
import html as htmllib

def _plain(s):
    return " ".join(htmllib.unescape(re.sub(r"<[^>]*>", "", s)).split())

for page, script, lang in (("index.html", "assets/home.js", 0), ("az/index.html", "assets/home-az.js", 1),
                           ("ru/index.html", "assets/home-ru.js", 2)):
    markup = open(os.path.join(ROOT, page), encoding="utf-8").read()
    code = open(os.path.join(ROOT, script), encoding="utf-8").read()
    for m in re.finditer(r'<([a-z0-9]+)\b[^>]*?\bdata-i="(\w+)"[^>]*>(.*?)</\1>', markup, re.S):
        key = m.group(2)
        values = re.findall(r'[,{]\s*"?%s"?\s*:\s*"((?:[^"\\\n]|\\.)*)"' % key, code)
        if len(values) != 3:  # not one text per language: filled some other way
            continue
        shown = re.sub(r"\\(.)", r"\1", values[lang])
        if _plain(m.group(3)) != _plain(shown):
            errors.append(f"{page}: data-i={key} says {_plain(m.group(3))[:60]!r}, the script shows {_plain(shown)[:60]!r}")
for d, dirs, files in os.walk(ROOT):
    dirs[:] = [x for x in dirs if x not in {".git", "tools", "private", "node_modules", "pdfjs"}]
    for name in files:
        if name.endswith(".html"):
            rel = os.path.relpath(os.path.join(d, name), ROOT).replace(os.sep, "/")
            for m in re.finditer(r"(©|&copy;)\s*20\d\d[^<]{0,30}", open(os.path.join(ROOT, rel), encoding="utf-8", errors="ignore").read()):
                errors.append(f"{rel}: copyright line with a year goes out of date: {m.group(0)!r}")
# Owner's decision (01.01.2027): the site promises no publishing schedule; the guides did not come weekly.
SCHEDULE = re.compile(r"new (guide|article)s? (every|each) week|weekly new (guide|article)|hər həftə yeni bələdçi|(нов(ая|ый) (статья|руководство)) каждую неделю", re.I)
for d, dirs, files in os.walk(ROOT):
    dirs[:] = [x for x in dirs if x not in {".git", "tools", "private", "node_modules", "pdfjs"}]
    for name in files:
        rel = os.path.relpath(os.path.join(d, name), ROOT).replace(os.sep, "/")
        if name.endswith(".html") or re.match(r"assets/home(-\w\w)?\.js$", rel):
            for m in SCHEDULE.finditer(open(os.path.join(ROOT, rel), encoding="utf-8", errors="ignore").read()):
                errors.append(f"{rel}: promises a publishing schedule: {m.group(0)!r}")
# Owner's rule (01.01.2027): nothing that already works may be announced as "soon". The AI Document Generator
# and the QHSE Platform are open. dSoon is only the button label of a document flagged soon:true.
SOON = re.compile("|".join([
    r"coming soon", r"launching soon", r"скоро запуск", r"скоро открытие", r"tezliklə istifadəyə",
    r"""(>|:\s*["'])\s*(скоро|tezliklə)\s*[<"']""",
]), re.I)
for d, dirs, files in os.walk(ROOT):
    dirs[:] = [x for x in dirs if x not in {".git", "tools", "private", "node_modules", "pdfjs"}]
    for name in files:
        rel = os.path.relpath(os.path.join(d, name), ROOT).replace(os.sep, "/")
        if not (name.endswith(".html") or re.match(r"assets/home(-\w\w)?\.js$", rel)):
            continue
        text = own_text(open(os.path.join(ROOT, rel), encoding="utf-8", errors="ignore").read())
        text = re.sub(r'\bdSoon:"[^"]*"', "", text)
        for m in SOON.finditer(text):
            errors.append(f"{rel}: says 'soon' about something: {text[max(0, m.start() - 60):m.end() + 20]!r}")
# Owner's rule (30.12.2026): the client sees artificial intelligence, not a library, and no count of how many
# works or documents it holds. Method statement pages were removed from the site.
MACHINE = re.compile("|".join([
    r"\b\d+\+? (types of work|project and system types|general topics)", r"\b260\+",
    r"document library", r"library at a glance", r"in the library", r"библиотек[аеуи] (документов|в цифрах)", r"в библиотеке",
    r"(sənəd )kitabxanası", r"kitabxanada sənəd", r"browse the library",
]), re.I)
for d, dirs, files in os.walk(ROOT):
    dirs[:] = [x for x in dirs if x not in {".git", "tools", "private", "node_modules", "training", "guides", "tests", "functions", "worker", "pdfjs"}]
    for name in files:
        rel = os.path.relpath(os.path.join(d, name), ROOT).replace(os.sep, "/")
        if not (name.endswith(".html") or re.match(r"assets/home(-\w\w)?\.js$", rel)):
            continue
        text = own_text(open(os.path.join(ROOT, rel), encoding="utf-8", errors="ignore").read())
        for m in MACHINE.finditer(re.sub(r"/\*.*?\*/|<style\b.*?</style>", " ", text, flags=re.S)):
            errors.append(f"{rel}: library / count wording: {text[max(0, m.start() - 40):m.end() + 40]!r}")
        if 'href="/method-statements' in text:
            errors.append(f"{rel}: links to the removed method statement pages")
        if rel.startswith("method-statements/") and 'http-equiv="refresh"' not in text:
            errors.append(f"{rel}: method statement page is back (only a redirect may be here)")
for name in ("sitemap.xml", "urls.txt"):
    if "/method-statements" in open(os.path.join(ROOT, name), encoding="utf-8").read():
        errors.append(f"{name}: lists the removed method statement pages")
# Every page carries the same, complete site menu (tools/menu.py).
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import menu as site_menu
errors += site_menu.check()
# 30.12: what we sell was spread over several menus. It is all on /products/, with the same prices.
errors += __import__("importlib").import_module("products-page").check()
# 30.12: the paid AI plans were only described on /ai/ and could not be pressed. Every plan stays a button that leads to payment.
land = open(os.path.join(ROOT, "ai/index.html"), encoding="utf-8").read()
app = open(os.path.join(ROOT, "ai/app/index.html"), encoding="utf-8").read()
sold = dict(re.findall(r'\["(\w+)","[^"]*","\$(\d+)', (re.search(r"const PLAN_CARDS=\[(.*)\];", app) or [0, ""])[1]))
pay = (re.search(r"const PLAN_LINKS=\{([^}]*)\}", app) or [0, ""])[1]
if len(sold) < 4: errors.append("ai/app: PLAN_CARDS not found")
for plan, price in sold.items():
    card = re.search(r'<a [^>]*href="/ai/app/\?plan=' + plan + r'"[^>]*>(.*?)</a>', land, re.S)
    if not card: errors.append(f"ai/index.html: plan {plan} is not clickable")
    elif "$" + price not in card[1]: errors.append(f"ai/index.html: plan {plan} does not show its price ${price}")
    if price != "0" and not re.search(plan + r':"https://buy\.polar\.sh/', pay): errors.append(f"ai/app: plan {plan} has no payment link")
for need in ('id="plan-pick"', 'id="plan-grid"', '.get("plan")', 'get("paid")', "await planAfterSignIn()"):
    if need not in app: errors.append("ai/app: plan selection is not wired: " + need)
# 30.12: a style added after the favicon links failed CI only after publishing (tools/add-nav.py moved the links).
# Every page ends its head exactly as add-nav.py writes it, so this is found before uploading.
fav = re.search(r"^FAV = '(.*)'", open(os.path.join(ROOT, "tools/add-nav.py"), encoding="utf-8").read(), re.M)[1]
for d, ds, fs in os.walk(ROOT):
    for name in fs:
        rel = os.path.relpath(os.path.join(d, name), ROOT).replace(os.sep, "/")
        if not name.endswith(".html") or rel.startswith(("node_modules", "private", "preview", ".git", "tools/", "samples/", "google")): continue
        text = open(os.path.join(d, name), encoding="utf-8").read()
        if 'http-equiv="refresh"' not in text and "</head>" in text and fav + "</head>" not in text:
            errors.append(f"{rel}: the favicon block must be last in <head> (run tools/add-nav.py)")
# 30.12: every preview PDF sent readers to qhseexpert.com/#documents, a section that had been removed.
# An address printed in a PDF stays in people's files: the home pages must keep answering it.
builder = open(os.path.join(ROOT, "tools/library/build_previews.py"), encoding="utf-8").read()
printed = set(re.findall(r"qhseexpert\.com/#([a-z]+)", builder)) | {"documents", "kits"}  # "documents" is in PDFs already downloaded
for home in ("assets/home.js", "assets/home-ru.js", "assets/home-az.js"):
    js = open(os.path.join(ROOT, home), encoding="utf-8").read()
    pages = re.findall(r'"(\w+)"', (re.search(r"const PAGES = \[(.*?)\];", js) or [0, ""])[1])
    for a in sorted(printed):
        if a not in pages and f'pg === "{a}"' not in js: errors.append(f"{home}: the address /#{a} printed in the previews leads nowhere")
if "#documents" in builder: errors.append("tools/library/build_previews.py: new previews must not print the removed #documents address")
# 30.12: previews showed ISO 9001:2015 / 14001:2015 long after the kits had moved to 2026.
# samples/previews.json is written by the preview builder, which refuses a page with an old edition;
# a PDF that did not go through it (or was swapped afterwards) stops the publish.
import hashlib
manifest_path = os.path.join(ROOT, "samples/previews.json")
manifest = json.load(open(manifest_path, encoding="utf-8")) if os.path.exists(manifest_path) else {}
for f in sorted(os.listdir(os.path.join(ROOT, "samples"))):
    if not f.endswith(".pdf") or f.startswith("AI-"): continue
    digest = hashlib.sha256(open(os.path.join(ROOT, "samples", f), "rb").read()).hexdigest()
    if manifest.get(f, {}).get("sha256") != digest: errors.append(f"samples/{f}: not checked for old standard editions (rebuild previews)")
# 01.01: kit pages listed previews of documents that the sold archive does not contain.
# tools/kit-previews.json names the previews confirmed to be in a kit; a kit page may link only to these.
import glob, re
kit_list = os.path.join(ROOT, "tools/kit-previews.json")
in_kits = set(json.load(open(kit_list, encoding="utf-8"))) if os.path.exists(kit_list) else set()
for base in ("kits", "az/kits", "ru/kits"):
    for page in sorted(glob.glob(os.path.join(ROOT, base, "*", "index.html"))):
        for block in re.findall(r'<details class="dp-prev">.*?</details>', open(page, encoding="utf-8").read(), re.S):
            for f in re.findall(r'href="/samples/([^"]+\.pdf)"', block):
                if f not in in_kits: errors.append(f"{os.path.relpath(page, ROOT)}: lists {f}, which is not in the kit archive")
print(f"Checked {n} pages: {len(errors)} errors, {len(warnings)} warnings")
for w in warnings[:40]: print("WARN", w)
for e in errors[:80]: print("ERROR", e)
sys.exit(1 if errors else 0)
