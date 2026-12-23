#!/usr/bin/env python3
"""Redirect stubs for pages that were merged into /services/ or removed (GitHub Pages has no server redirects).
Run after tools/build-pages.js (called from it automatically)."""
import pathlib
root = pathlib.Path(__file__).resolve().parent.parent
def stub(d, target, title):
    d.mkdir(parents=True, exist_ok=True)
    (d / "index.html").write_text(f'<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>{title}</title><meta name="robots" content="noindex,follow"><link rel="canonical" href="https://qhseexpert.com{target}"><meta http-equiv="refresh" content="0;url={target}"><script>location.replace("{target}")</script></head><body><p>This page has moved to <a href="{target}">{target}</a>.</p></body></html>\n', encoding="utf-8")
for pre in ("", "az", "ru"):
    P = ("/" + pre) if pre else ""
    base = root / pre if pre else root
    for g in ["tenders", "experience", "hse-consultancy-baku", "iso-consultant-azerbaijan", "hse-inspection-baku", "qaqc-inspection-baku", "inspection"]:
        stub(base / g, P + "/services/", "QHSE Expert services")
    stub(base / "documents", P + "/#kits", "QHSE Expert template kits")
print("redirect stubs written")
