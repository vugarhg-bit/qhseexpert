#!/usr/bin/env python3
"""Redirect stubs for pages that were merged into /services/ or removed (GitHub Pages has no server redirects).
Run after tools/build-pages.js (called from it automatically)."""
import pathlib
root = pathlib.Path(__file__).resolve().parent.parent
def stub(d, target, title):
    d.mkdir(parents=True, exist_ok=True)
    (d / "index.html").write_text(f'<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>{title}</title><link rel="canonical" href="https://qhseexpert.com{target}"><meta http-equiv="refresh" content="0;url={target}"><script>location.replace("{target}")</script></head><body><p>This page has moved to <a href="{target}">{target}</a>.</p></body></html>\n', encoding="utf-8")
for pre in ("", "az", "ru"):
    P = ("/" + pre) if pre else ""
    base = root / pre if pre else root
    for g in ["tenders", "experience", "hse-consultancy-baku", "hse-inspection-baku", "qaqc-inspection-baku", "inspection", "hse-staffing-azerbaijan"]:
        stub(base / g, P + "/services/", "QHSE Expert services")
    stub(base / "iso-consultant-azerbaijan", P + "/iso-consultant/", "ISO consultant")
    stub(base / "documents", P + "/#kits", "QHSE Expert template kits")
    if not pre:
        stub(base / "training", "/free-hse-courses/", "QHSE Expert online courses")
    # removed single-document pages: send visitors and search engines to the kit that contains the document
    for code in (root / "tools" / "removed-documents.txt").read_text().split():
        kit = "iso-9001-2015" if code.startswith("qms") else "iso-45001-2018" if code.startswith("hse") else "qaqc-kit-en-1090-iec-61439"
        stub(base / "documents" / code, f"{P}/kits/{kit}/", "QHSE Expert template kits")
# method statement pages were removed (owner, 30.12.2026)
for slug in ["", 'blasting-and-painting', 'concrete-works', 'confined-space-entry', 'electrical-isolation-loto', 'excavation', 'hot-work', 'hydrostatic-pressure-test', 'lifting-operations', 'pipe-installation-and-welding', 'scaffold-erection', 'structural-steel-erection', 'work-at-height']:
    stub(root / "method-statements" / slug, "/ai/", "QHSE Expert AI Document Generator")
# the News section was removed (17.12.2026): old news addresses go to the guides
for path in (root / "tools" / "removed-news.txt").read_text().split():
    pre = path.split("/")[0]
    stub(root / path, f"/{pre}/guides/" if pre in ("az", "ru") else "/guides/", "QHSE Expert guides")
print("redirect stubs written")
