#!/usr/bin/env python3
"""Add canonical + meta description + short title to /training/<slug>/ pages (idempotent)."""
import json, html, re, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
courses = json.loads((ROOT / "training" / "courses.json").read_text(encoding="utf-8"))
def alts(c):
    ls = c.get("langs") or ["en"]
    if len(ls) < 2: return ""
    base = f'https://qhseexpert.com/training/{c["slug"]}/'
    out = "".join(f'<link rel="alternate" hreflang="{l}" href="{base}{"" if l == "en" else l + "/"}">' for l in ls)
    return out + f'<link rel="alternate" hreflang="x-default" href="{base}">\n'

for c in courses:
    f = ROOT / "training" / c["slug"] / "index.html"
    if not f.exists(): continue
    t = f.read_text(encoding="utf-8")
    title = f'{c["title"]} course online | QHSE Expert'
    if len(title) > 60: title = f'{c["title"]} course | QHSE Expert'
    if len(title) > 60:
        m = re.match(r"Internal Auditor: Professional Level \((.*)\)$", c["title"])
        short = f'Internal Auditor {m.group(1)}' if m else re.sub(r"\s*\([^)]*$", "", c["title"][:38].rstrip()).rstrip(" ,:-")
        title = f'{short} course online | QHSE Expert'
        if len(title) > 62: title = f'{short} | QHSE Expert'
    summ = c["summary"].strip()
    desc = f'Free online HSE/QHSE course: {summ} Slides, exam and certificate. {c["duration"]}.'
    if len(desc) > 155: desc = f'Online course: {summ}'
    if len(desc) > 155: desc = desc[:152].rsplit(" ", 1)[0].rstrip(",;:") + "..."
    url = f'https://qhseexpert.com/training/{c["slug"]}/'
    t = re.sub(r"<title>.*?</title>", lambda m: f"<title>{html.escape(title)}</title>", t, count=1, flags=re.S)
    t = re.sub(r'<meta name="description"[^>]*>\s*', "", t)
    t = re.sub(r'<link rel="canonical"[^>]*>\s*', "", t)
    t = re.sub(r'<link rel="alternate" hreflang="[^"]*"[^>]*>\s*', "", t)
    t = re.sub(r'<meta (?:property="og:|name="twitter:)[^>]*>\s*', "", t)
    inject = (f'<meta name="description" content="{html.escape(desc, quote=True)}">\n'
              f'<link rel="canonical" href="{url}">\n'
              f'<meta property="og:type" content="website"><meta property="og:site_name" content="QHSE Expert">'
              f'<meta property="og:title" content="{html.escape(title, quote=True)}">'
              f'<meta property="og:description" content="{html.escape(desc, quote=True)}">'
              f'<meta property="og:url" content="{url}"><meta property="og:image" content="https://qhseexpert.com/thumb.png">'
              f'<meta name="twitter:card" content="summary_large_image">\n' + alts(c))
    t = re.sub(r'<script type="application/ld\+json">.*?</script>\s*', "", t, flags=re.S)
    ld = {"@context": "https://schema.org", "@type": "Course", "name": c["title"], "description": summ,
          "url": url, "inLanguage": "en", "isAccessibleForFree": True,
          "provider": {"@type": "Organization", "name": "QHSE Expert", "sameAs": "https://qhseexpert.com/"},
          "hasCourseInstance": {"@type": "CourseInstance", "courseMode": "online", "courseWorkload": c["duration"]}}
    inject += '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + '</script>\n'
    t = t.replace("</title>", "</title>\n" + inject, 1)
    f.write_text(t, encoding="utf-8")

# ru/az translations: canonical + meta description (translated summary), idempotent
for c in courses:
    for lg in ("ru", "az"):
        f = ROOT / "training" / c["slug"] / lg / "index.html"
        src = ROOT / "training" / "src" / f'{c["slug"]}.{lg}.json'
        if not f.exists() or not src.exists(): continue
        tr = json.loads(src.read_text(encoding="utf-8"))
        t = f.read_text(encoding="utf-8")
        summ = (tr.get("summary") or c["summary"]).strip()
        desc = summ if len(summ) <= 155 else summ[:152].rsplit(" ", 1)[0].rstrip(",;:") + "..."
        url = f'https://qhseexpert.com/training/{c["slug"]}/{lg}/'
        t = re.sub(r'<meta name="description"[^>]*>\s*', "", t)
        t = re.sub(r'<link rel="canonical"[^>]*>\s*', "", t)
        t = re.sub(r'<link rel="alternate" hreflang="[^"]*"[^>]*>\s*', "", t)
        t = re.sub(r'<meta (?:property="og:|name="twitter:)[^>]*>\s*', "", t)
        mt0 = re.search(r"<title>(.*?)</title>", t, flags=re.S)
        ttl = html.unescape(mt0.group(1)) if mt0 else c["title"]
        loc = "ru_RU" if lg == "ru" else "az_AZ"
        inject = (f'<meta name="description" content="{html.escape(desc, quote=True)}">\n'
                  f'<link rel="canonical" href="{url}">\n'
                  f'<meta property="og:type" content="website"><meta property="og:site_name" content="QHSE Expert">'
                  f'<meta property="og:title" content="{html.escape(ttl, quote=True)}">'
                  f'<meta property="og:description" content="{html.escape(desc, quote=True)}">'
                  f'<meta property="og:url" content="{url}"><meta property="og:locale" content="{loc}">'
                  f'<meta property="og:image" content="https://qhseexpert.com/thumb.png">'
                  f'<meta name="twitter:card" content="summary_large_image">\n' + alts(c))
        mt = re.search(r"<title>(.*?)</title>", t, flags=re.S)
        if mt and len(mt.group(1)) > 65:
            short = re.sub(r" — (онлайн-курс и экзамен|onlayn kurs və imtahan)(?= \| QHSE)", "", mt.group(1))
            t = t.replace(mt.group(0), f"<title>{short}</title>", 1)
        t = t.replace("</title>", "</title>\n" + inject, 1)
        f.write_text(t, encoding="utf-8")
