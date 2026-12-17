#!/usr/bin/env python3
"""Static site checks: title/description length, canonical, H1, JSON-LD validity, internal links."""
import json, os, re, sys
from html.parser import HTMLParser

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

print(f"Checked {n} pages: {len(errors)} errors, {len(warnings)} warnings")
for w in warnings[:40]: print("WARN", w)
for e in errors[:80]: print("ERROR", e)
sys.exit(1 if errors else 0)
