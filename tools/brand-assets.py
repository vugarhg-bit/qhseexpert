#!/usr/bin/env python3
"""Rebuild every logo file from the two vector masters:
assets/brand/qhse-expert-logo.svg (full logo) and assets/brand/qhse-expert-icon.svg (emblem only).
Run after changing a master: python3 tools/brand-assets.py   (needs cairosvg, Pillow)"""
import re, io, pathlib, zipfile, cairosvg
from PIL import Image
R = pathlib.Path(__file__).resolve().parent.parent; A = R/'assets'; B = A/'brand'
def parts(f):
    s = f.read_text(encoding='utf-8'); vb = list(map(float, re.search(r'viewBox="([^"]+)"', s).group(1).split()))
    return re.search(r'<svg[^>]*>(.*)</svg>', s, re.S).group(1), vb
def place(body, vb, x, y, w):
    k = w/vb[2]; return f'<g transform="translate({x - vb[0]*k:.3f} {y - vb[1]*k:.3f}) scale({k:.5f})">{body}</g>'
icon, ivb = parts(B/'qhse-expert-icon.svg'); logo, lvb = parts(B/'qhse-expert-logo.svg')
def svg(w, h, inner, label='QHSE expert'): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" role="img" aria-label="{label}">{inner}</svg>'
# emblem on a white rounded plate: for dark headers, browser tabs, home-screen icons
badge = svg(240, 240, '<rect width="240" height="240" rx="48" fill="#fff"/>' + place(icon, ivb, 14, 14, 212))
for f in (B/'qhse-expert-badge.svg', A/'favicon.svg'): f.write_text(badge)
avatar = svg(400, 400, '<rect width="400" height="400" fill="#fff"/>' + place(logo, lvb, 200-140, 200-140*lvb[3]/lvb[2], 280))
(B/'qhse-expert-avatar.svg').write_text(avatar)
(A/'logo-icon.svg').write_text((B/'qhse-expert-icon.svg').read_text()); (A/'logo.svg').write_text((B/'qhse-expert-logo.svg').read_text())
def png(s, f, w, bg=None):
    im = Image.open(io.BytesIO(cairosvg.svg2png(bytestring=s.encode(), output_width=w))).convert('RGBA')
    if bg: b = Image.new('RGBA', im.size, bg); b.alpha_composite(im); im = b.convert('RGB')
    im.save(f)
png((B/'qhse-expert-icon.svg').read_text(), B/'qhse-expert-icon.png', 1024)
png((B/'qhse-expert-logo.svg').read_text(), B/'qhse-expert-logo.png', 1200)
png(avatar, B/'qhse-expert-avatar.png', 800, 'white')
png(svg(180, 180, '<rect width="180" height="180" fill="#fff"/>' + place(icon, ivb, 14, 14, 152)), A/'apple-touch-icon.png', 180, 'white')
png(badge, A/'favicon-96.png', 96)
def canvas(w, h, lh):
    lw = lh*lvb[2]/lvb[3]
    return svg(w, h, f'<rect width="{w}" height="{h}" fill="#fff"/>' + place(logo, lvb, (w-lw)/2, (h-lh)/2, lw))
png(canvas(1584, 396, 330), B/'qhse-expert-banner.png', 1584, 'white')   # LinkedIn cover
png(canvas(1200, 630, 510), R/'thumb.png', 1200, 'white')                # link preview (og:image)
with zipfile.ZipFile(B/'qhse-expert-logo-pack.zip', 'w', zipfile.ZIP_DEFLATED) as z:
    for f in sorted(B.glob('qhse-expert-*')):
        if f.suffix != '.zip': z.write(f, f.name)
print('brand files rebuilt')
