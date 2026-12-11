#!/usr/bin/env python3
"""Add canonical + meta description + short title to /training/<slug>/ pages (idempotent)."""
import json, html, re, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
courses = json.loads((ROOT / "training" / "courses.json").read_text(encoding="utf-8"))
for c in courses:
    f = ROOT / "training" / c["slug"] / "index.html"
    if not f.exists(): continue
    t = f.read_text(encoding="utf-8")
    title = f'{c["title"]} online course | QHSE Expert'
    if len(title) > 60: title = f'{c["title"]} course | QHSE Expert'
    if len(title) > 60: title = f'{c["title"][:38].rstrip()} | QHSE Expert'
    summ = c["summary"].strip()
    desc = f'Free online HSE/QHSE course: {summ} Slides, exam and certificate. {c["duration"]}.'
    if len(desc) > 155: desc = f'Online course: {summ}'
    if len(desc) > 155: desc = desc[:152].rsplit(" ", 1)[0].rstrip(",;:") + "..."
    url = f'https://qhseexpert.com/training/{c["slug"]}/'
    t = re.sub(r"<title>.*?</title>", lambda m: f"<title>{html.escape(title)}</title>", t, count=1, flags=re.S)
    t = re.sub(r'<meta name="description"[^>]*>\s*', "", t)
    t = re.sub(r'<link rel="canonical"[^>]*>\s*', "", t)
    inject = (f'<meta name="description" content="{html.escape(desc, quote=True)}">\n'
              f'<link rel="canonical" href="{url}">\n')
    t = t.replace("</title>", "</title>\n" + inject, 1)
    f.write_text(t, encoding="utf-8")
