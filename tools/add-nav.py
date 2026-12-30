#!/usr/bin/env python3
"""Run after any build: python3 tools/add-nav.py. The site menu itself lives in tools/menu.py;
this adds it to every page, then the logo and favicon links."""
import re, pathlib
import menu
root = pathlib.Path(__file__).resolve().parent.parent
menu.main()
TOPLOGO = '<img class="qtl" src="/assets/brand/qhse-expert-badge.svg" alt="" width="34" height="34" style="flex:none;width:34px;height:34px;margin-right:6px">'
FAV = '<link rel="icon" type="image/svg+xml" href="/assets/favicon.svg"><link rel="icon" type="image/png" sizes="96x96" href="/assets/favicon-96.png"><link rel="apple-touch-icon" href="/assets/apple-touch-icon.png"><style id="qbrand">.qtl+b::before{display:none!important}</style>'
def brand(s):
    """Logo in the simple top bar and favicon links on every real page (not on redirect stubs)."""
    if 'http-equiv="refresh"' in s or "</head>" not in s: return s
    s = re.sub(r'(<div class="top"><div class="w">)(?:<img class="qtl"[^>]*>)?(?=<b>)', lambda m: m.group(1) + TOPLOGO, s, count=1)
    s = re.sub(r'<link rel="(?:icon|apple-touch-icon)"[^>]*>|<style id="qbrand">.*?</style>', "", s)
    return s.replace("</head>", FAV + "</head>", 1)
for f in root.rglob("*.html"):
    rel = f.relative_to(root).as_posix()
    if rel.startswith(("node_modules", "private", "preview", ".git", "tools/", "samples/", "google")): continue
    s = f.read_text(encoding="utf-8"); t = brand(s)
    if t != s: f.write_text(t, encoding="utf-8")
