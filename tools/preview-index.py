#!/usr/bin/env python3
"""Writes tools/previews.json: the free preview PDFs in samples/ with their titles, for the kit pages.
Run after adding or removing a preview (needs pdfinfo)."""
import json, pathlib, re, subprocess
root = pathlib.Path(__file__).resolve().parent.parent
out = []
for f in sorted((root / "samples").glob("*-preview.pdf")):
    info = subprocess.run(["pdfinfo", str(f)], capture_output=True, text=True, check=True).stdout
    m = re.search(r"^Title:\s+(.+)$", info, re.M)
    title = re.sub(r"\s*\(preview\)\s*$", "", m.group(1).strip()) if m else f.stem.replace("-preview", "").replace("-", " ")
    code = re.match(r"^((?:HSE|QMS|QAQC)-[A-Z]+(?:-\d+)+)", f.name)
    if not code: continue
    code = code.group(1)
    title = title[len(code):].strip(" -–—:|") if title.startswith(code) else title
    title = re.sub(r"^AZ\s+", "", title)
    out.append({"file": f.name, "code": code, "title": title, "az": "-AZ-" in f.name})
(root / "tools" / "previews.json").write_text(json.dumps(out, ensure_ascii=False, indent=0) + "\n", encoding="utf-8")
print(len(out), "previews indexed")
