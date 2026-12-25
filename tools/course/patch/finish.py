#!/usr/bin/env python3
"""Set honest study durations (from the real amount of text) and make sure every course page loads the player upgrade."""
import json, re, html, pathlib, sys
ROOT = pathlib.Path(__file__).resolve().parents[3]
SRC = ROOT / 'training' / 'src'
TAG = '<script src="/assets/course-live.js?v=5" defer></script>\n'
UNIT = {'en': ('h', 'min'), 'ru': ('ч', 'мин'), 'az': ('saat', 'dəq')}

def words(c):
    out = []
    def walk(v):
        if isinstance(v, str) and not v.lstrip().startswith('<svg'): out.append(v)
        elif isinstance(v, dict): [walk(x) for k, x in v.items() if k not in ('notes', 'id', 'layout', 'img', 'svg')]
        elif isinstance(v, list): [walk(x) for x in v]
    walk(c['slides'])
    return len(' '.join(out).split())

def total_minutes(c):
    study = words(c) / 110 + 15          # careful reading, plus scenarios, checklists and knowledge checks
    return int(round((study + 30) / 5) * 5)   # 30 minutes for the exam

done = {}
for f in sorted(SRC.glob('*.json')):
    m = re.fullmatch(r'(.+)\.(ru|az)\.json', f.name)
    if m: continue
    c = json.loads(f.read_text(encoding='utf-8'))
    slug, old, mins = c['slug'], c['duration'], total_minutes(c)
    new = f'{mins // 60} h {mins % 60:02d} min' if mins >= 60 else f'{mins} min'
    done[slug] = (old, new, mins)
    for lang in ('en', 'ru', 'az'):
        sf = SRC / (slug + ('' if lang == 'en' else '.' + lang) + '.json')
        page = ROOT / 'training' / slug / ('index.html' if lang == 'en' else lang + '/index.html')
        if not sf.exists() or not page.exists(): continue
        d = json.loads(sf.read_text(encoding='utf-8'))
        o = d['duration']
        hh, mm = UNIT[lang]
        n = new if lang == 'en' else (f'{mins // 60} {hh} {mins % 60:02d} {mm}' if mins >= 60 else f'{mins} {mm}')
        # course map: keep each part's share of the study time
        for s in d['slides']:
            if s['layout'] == 'table':
                cells = [(r, re.fullmatch(r'(\d+) (\S+)', r[-1])) for r in s['rows']]
                if len(cells) >= 5 and all(m for _, m in cells):
                    parts = cells[:-1]; tot = sum(int(m.group(1)) for _, m in parts)
                    for r, m2 in parts: r[-1] = f'{max(5, int(round(int(m2.group(1)) / tot * (mins - 30) / 5) * 5))} {m2.group(2)}'
                    break
        d['duration'] = n
        sf.write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding='utf-8')
        h = page.read_text(encoding='utf-8')
        for a, b in ((o, n), (json.dumps(o)[1:-1], json.dumps(n)[1:-1])): h = h.replace(a, b)
        if 'course-live.js' not in h:
            i = h.rindex('</body>'); h = h[:i] + TAG + h[i:]
        page.write_text(h, encoding='utf-8')
    # landing pages and the catalogue that quote the old duration
    for extra in (ROOT / 'training' / (slug + '-professional') / 'index.html',):
        if extra.exists(): extra.write_text(extra.read_text(encoding='utf-8').replace(old, new), encoding='utf-8')

cj = ROOT / 'training' / 'courses.json'
cat = json.loads(cj.read_text(encoding='utf-8'))
for x in cat:
    if x['slug'] in done:
        x['duration'] = done[x['slug']][1]
        x['slides'] = len(json.loads((SRC / (x['slug'] + '.json')).read_text(encoding='utf-8'))['slides'])
cj.write_text(json.dumps(cat, indent=1, ensure_ascii=False), encoding='utf-8')
for k, v in done.items(): print(k, v[0], '->', v[1])

# the slide count quoted on each course page (source slides plus the player's own)
for lang in ('en', 'ru', 'az'):
    extra = (ROOT / 'assets' / 'course-extra' / f'{lang}.txt').read_text(encoding='utf-8')
    live = {b.split('\n')[0].strip(): sum(bool(re.match(r'[FPCXSL]: ', l)) for l in b.split('\n')) for b in re.split(r'^# ', extra, flags=re.M)[1:]}
    for f in SRC.glob('*.json'):
        slug = f.name.split('.')[0]
        sf = SRC / (slug + ('' if lang == 'en' else '.' + lang) + '.json')
        page = ROOT / 'training' / slug / ('index.html' if lang == 'en' else lang + '/index.html')
        if f != sf or not page.exists(): continue
        n = len(json.loads(sf.read_text(encoding='utf-8'))['slides']) + live.get(slug, 0)
        h = page.read_text(encoding='utf-8')
        pat = r'(<p>[^<]{0,40}QE-[A-Z]+-\d\d · \d+ hissədə )\d+( )' if lang == 'az' else r'(<p>[^<]{0,40}QE-[A-Z]+-\d\d · )\d+( )'
        h = re.sub(pat, lambda m: m[1] + str(n) + m[2], h)
        page.write_text(h, encoding='utf-8')
