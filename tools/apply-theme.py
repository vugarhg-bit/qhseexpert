#!/usr/bin/env python3
"""Apply the 2027 brand (graphite + safety orange, Unbounded + Manrope) to the site.
  python3 tools/apply-theme.py          -> home page (index.html), training pages, verify page
Idempotent: pages that already carry the theme marker are only refreshed.
SEO pages get the theme from tools/build-pages.js (THEME constant)."""
import pathlib, re, subprocess, sys
root = pathlib.Path(__file__).resolve().parent.parent
FONT = ('<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
        '<link href="https://fonts.googleapis.com/css2?family=Unbounded:wght@500;600;700&family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet">')
SUB = """/*THEME2027*/
:root{--g:#0B0C0E;--o:#FF5B1F;--o2:#FF8A57;--paper:#F3F1EC}
body,body.app{font-family:Manrope,system-ui,sans-serif;background:var(--paper)}
header,header.top{background:var(--g)!important;padding-block:14px}
header b,header.top b{font:600 19px Unbounded,Manrope,sans-serif!important;letter-spacing:-.02em}
header b::before,header.top b::before{content:"";display:inline-block;width:12px;height:12px;border-radius:50%;background:var(--o);margin-right:10px;box-shadow:0 0 0 4px rgba(255,91,31,.2)}
h1:not(.canvas h1),.box h2,.result{font-family:Unbounded,Manrope,sans-serif!important;font-weight:600!important;letter-spacing:-.025em;color:var(--g)!important}
a{color:var(--g);text-decoration-color:var(--o);text-underline-offset:3px}
header a,header.top a{color:#C9CCD2!important}header a:hover{color:#fff!important}
.btn,button#go,.controls button.g,.pill{background:var(--o)!important;color:var(--g)!important;border-radius:999px!important}
.btn.n,.controls button,.tabs button[aria-pressed=true]{background:var(--g)!important;color:#fff!important;border-color:var(--g)!important;border-radius:999px}
.controls button.g{color:var(--g)!important}
.tabs button,.toc button{border-radius:999px}
#prog{background:var(--o)!important}
.timer,.cta{background:var(--g)!important}
.tag{background:var(--o)!important;color:var(--g)!important;border-radius:999px!important}
.lesson{border-left-color:var(--o)!important;background:#fff!important}
.box,.player{border-radius:22px!important;box-shadow:0 10px 40px rgba(11,12,14,.07)!important}
.cert{border-color:var(--g)!important;outline-color:var(--o)!important}
.cert .k{color:var(--o)!important}.cert h2,.cert .name{color:var(--g)!important;font-family:Unbounded,Manrope,sans-serif!important;font-weight:600!important}
input{border-radius:12px!important}
"""

def theme(path, extra=""):
    p = root / path
    if not p.exists(): return
    h = p.read_text(encoding="utf-8")
    h = re.sub(r'(<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>)?<link href="https://fonts.googleapis.com/css2\?[^"]+" rel="stylesheet">', FONT, h, count=1)
    h = re.sub(r"<style>/\*THEME2027\*/.*?</style>", "", h, flags=re.S)
    h = h.replace("</head>", "<style>" + SUB + extra + "</style></head>", 1)
    p.write_text(h, encoding="utf-8"); print("themed", path)

# home page: full redesign (same transform as the preview)
if "REDESIGN 2027" not in (root / "index.html").read_text(encoding="utf-8"):
    subprocess.run([sys.executable, str(root / "tools" / "build-preview.py"), "--live"], check=True)
for t in sorted((root / "training").glob("*/index.html")):
    theme(t.relative_to(root))
theme("verify/index.html")
