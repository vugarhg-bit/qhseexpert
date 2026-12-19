#!/usr/bin/env python3
"""Pre-renders JS-filled home page blocks (services, tiers, steps, kits, CV, topics) into static HTML
so crawlers see them without running scripts. Run after changing content in index.html:
  python3 tools/prerender-home.py   (needs google-chrome). JS re-renders the same blocks on load."""
import re, subprocess, sys, os, time
from bs4 import BeautifulSoup
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IDS = ["svc", "tiers", "steps", "kitlist", "cv", "topics"]
PAGES = [("index.html", ""), ("ru/index.html", "ru/"), ("az/index.html", "az/")]
srv = subprocess.Popen([sys.executable, "-m", "http.server", "8766"], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
try:
    for f, url in PAGES:
        dom = subprocess.run(["google-chrome", "--headless=new", "--no-sandbox", "--disable-gpu", "--virtual-time-budget=8000",
                              "--dump-dom", "http://localhost:8766/" + url], capture_output=True, text=True, timeout=120).stdout
        soup = BeautifulSoup(dom, "lxml")
        src = open(os.path.join(ROOT, f), encoding="utf-8").read()
        for i in IDS:
            el = soup.find(id=i)
            inner = el.decode_contents() if el else ""
            if len(inner) < 50:
                print("WARN empty", f, i); continue
            inner = re.sub(r'\s*style="transition-delay:[^"]*"', "", inner)
            inner = re.sub(r'\s*style=""', "", inner)
            pat = re.compile(r'(<(?P<t>div|ol|ul)\b[^>]*\bid="%s"[^>]*>)(<!--pre-->.*?<!--/pre-->)?(</(?P=t)>)' % i, re.S)
            m = pat.search(src)
            if not m: print("WARN no container", f, i); continue
            src = src[:m.start()] + m.group(1) + "<!--pre-->" + inner + "<!--/pre-->" + m.group(4) + src[m.end():]
        open(os.path.join(ROOT, f), "w", encoding="utf-8").write(src)
        print("ok", f)
finally:
    srv.terminate()
