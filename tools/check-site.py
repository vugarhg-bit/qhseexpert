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
        self.h1 = 0; self.ld = []; self.in_ld = False; self.links = []; self.noindex = False

    def handle_starttag(self, t, a):
        a = dict(a)
        if t == "title": self.in_title = True
        elif t == "meta" and a.get("name") == "description": self.desc = a.get("content", "")
        elif t == "meta" and a.get("name") == "robots" and "noindex" in a.get("content", ""): self.noindex = True
        elif t == "link" and a.get("rel") == "canonical": self.canon = a.get("href")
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


n = 0
for f, url in pages():
    n += 1
    p = P(); p.feed(open(f, encoding="utf-8", errors="ignore").read())
    if p.noindex: continue
    t = p.title.strip()
    if not t: errors.append(f"{url}: no <title>")
    elif len(t) > 100: warnings.append(f"{url}: title {len(t)} chars")
    if not p.desc: errors.append(f"{url}: no meta description")
    elif len(p.desc) > 160: warnings.append(f"{url}: description {len(p.desc)} chars")
    if not p.canon: errors.append(f"{url}: no canonical")
    if p.h1 != 1: warnings.append(f"{url}: {p.h1} H1 tags")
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
    "az": ["Sertifikatlı onlayn təlimlər", "Tender sənədləri", "İstifadəyə hazır sənəd paketləri"],
    "ru": ["Онлайн-обучение с сертификатами", "Тендерная документация", "Готовые комплекты документации"],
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
    "iso-9001-documents/index.html": ["106 documents", "19 procedures"],
    "az/iso-9001-documents/index.html": ["106 sənəd", "19 prosedur"],
    "ru/iso-9001-documents/index.html": ["106 документов", "19 процедур"],
    "iso-45001-documents/index.html": ["124 editable HSE documents"],
    "az/iso-45001-documents/index.html": ["124 redaktə edilə bilən SƏTƏM sənədi"],
    "ru/iso-45001-documents/index.html": ["124 редактируемых документа HSE"],
}.items():
    p = os.path.join(ROOT, f)
    if not os.path.isfile(p):
        errors.append(f"{f}: generated SEO landing page missing")
        continue
    html = open(p, encoding="utf-8", errors="ignore").read()
    for phrase in phrases:
        if phrase not in html:
            errors.append(f"{f}: expected product detail missing: {phrase}")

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
            if p.noindex:
                errors.append(f"sitemap.xml: noindex page included: {loc}")
            if p.canon != loc:
                errors.append(f"sitemap.xml: canonical mismatch for {loc} (found {p.canon})")
    except Exception as e:
        errors.append(f"sitemap.xml: could not be parsed ({e})")
else:
    errors.append("sitemap.xml: missing")

print(f"Checked {n} pages: {len(errors)} errors, {len(warnings)} warnings")
for w in warnings[:40]: print("WARN", w)
for e in errors[:80]: print("ERROR", e)
sys.exit(1 if errors else 0)
