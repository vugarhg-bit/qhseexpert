#!/usr/bin/env python3
"""Apply slide patches to training/src/*.json and inject slides into the built pages in place.
s-<lang>.txt, y-<lang>.txt: '# slug' then slide lines (inserted before the key-rules slide)
  K: title | heading::text | ...            cards
  T: title | col;col;col | a;b;c | ...      table
  B: title | item | item                    bullets
  S: title::sub                             statement
"""
import json, re, pathlib, sys
HERE = pathlib.Path(__file__).resolve().parent; ROOT = HERE.parents[2]
sys.path.insert(0, str(HERE.parent)); import build as B

def blocks(name):
    p = HERE / name
    out = {}
    if p.exists():
        for blk in re.split(r'^# ', p.read_text(encoding='utf-8'), flags=re.M)[1:]:
            lines = blk.split('\n'); out[lines[0].strip()] = [l for l in lines[1:] if l.strip()]
    return out

def mk(line, n):
    kind, rest = line[0], line[3:]
    p = [x.strip() for x in rest.split(' | ')]
    s = {'id': f'deep-{n}', 'title': p[0], 'notes': ''}
    if kind == 'K': s |= {'layout': 'cards', 'cards': [[x.strip() for x in c.split('::', 1)] for c in p[1:]]}
    elif kind == 'T': s |= {'layout': 'table', 'head': [x.strip() for x in p[1].split(';')], 'rows': [[x.strip() for x in r.split(';', len(p[1].split(';')) - 1)] for r in p[2:]]}; assert all(len(r) == len(s['head']) for r in s['rows']), line
    elif kind == 'S':
        title, sub = p[0].split('::', 1); s |= {'title': title, 'layout': 'statement', 'sub': sub}
    else: s |= {'layout': 'bullets', 'items': p[1:]}
    return s

def counts():
    """Slide count quoted on each course page: source slides plus the player's own animated ones."""
    for lang in ('en', 'ru', 'az'):
        extra = (ROOT / 'assets' / 'course-extra' / f'{lang}.txt').read_text(encoding='utf-8')
        live = {b.split('\n')[0].strip(): sum(bool(re.match(r'[FPCXSL]: ', l)) for l in b.split('\n')) for b in re.split(r'^# ', extra, flags=re.M)[1:]}
        for page in (ROOT / 'training').glob('*/index.html' if lang == 'en' else f'*/{lang}/index.html'):
            slug = page.parts[-2 if lang == 'en' else -3]
            h = page.read_text(encoding='utf-8')
            m = re.search(r'const DATA = (\{.*\});\n', h)
            if not m: continue
            n = len(json.loads(m.group(1))['slides']) + live.get(slug, 0)
            pat = r'(<p>[^<]{0,40}QE-[A-Z]+-\d\d · \d+ hissədə )\d+( )' if lang == 'az' else r'(<p>[^<]{0,40}QE-[A-Z]+-\d\d · )\d+( )'
            h = re.sub(pat, lambda x: x[1] + str(n) + x[2], h)
            if lang == 'ru':   # 1 слайд, 2 слайда, 5 слайдов
                word = 'слайд' if n % 10 == 1 and n % 100 != 11 else 'слайда' if n % 10 in (2, 3, 4) and n % 100 not in (12, 13, 14) else 'слайдов'
                h = re.sub(rf'(<p>[^<]{{0,40}}QE-[A-Z]+-\d\d · {n} )слайд(?:а|ов)?', lambda x: x[1] + word, h)
            page.write_text(h, encoding='utf-8')

def main():
    for lang in ('en', 'ru', 'az'):
        S = blocks(f's-{lang}.txt')
        for k, v in blocks(f'y-{lang}.txt').items(): S[k] = S.get(k, []) + v      # extra slides
        for k, v in blocks(f'z-{lang}.txt').items(): S[k] = S.get(k, []) + v
        lessons = blocks(f'l-{lang}.txt')                          # learner text shown under each slide
        for slug in sorted(set(S) | set(lessons)):
            src = ROOT / 'training' / 'src' / (slug + ('' if lang == 'en' else '.' + lang) + '.json')
            c = json.loads(src.read_text(encoding='utf-8'))
            L = dict(l.split('|', 1) for l in lessons.get(slug, []))
            if slug in S:
                c['slides'] = [s for s in c['slides'] if not s['id'].startswith('deep-')]
                new = [mk(l, i + 1) for i, l in enumerate(S[slug])]
                at = next((i for k in ('rules', 'statement', 'end') for i, s in enumerate(c['slides']) if s['layout'] == k), len(c['slides']))
                c['slides'][at:at] = new
            missing = set(L) - {s['id'] for s in c['slides']}; assert not missing, (slug, missing)
            for s in c['slides']:
                if s['id'] in L: s['notes'] = L[s['id']].replace('//', '\n\n')
            src.write_text(json.dumps(c, ensure_ascii=False, indent=1), encoding='utf-8')
            page = ROOT / 'training' / slug / ('index.html' if lang == 'en' else lang + '/index.html')
            h = page.read_text(encoding='utf-8')
            m = re.search(r'const DATA = (\{.*\});\n', h)
            data = json.loads(m.group(1))
            B.CUR.clear(); B.CUR.update(c); B.LANG[0] = lang
            data['slides'] = [re.sub(r'<aside>.*?</aside>', '', B.slide(s, i), flags=re.S) for i, s in enumerate(c['slides'])]
            data['notes'] = [s.get('notes', '') for s in c['slides']]; data['titles'] = [s['title'] for s in c['slides']]
            h = h[:m.start(1)] + json.dumps(data) + h[m.end(1):]
            page.write_text(h, encoding='utf-8')
    counts()
    cj = ROOT / 'training' / 'courses.json'
    cat = json.loads(cj.read_text(encoding='utf-8'))
    extra = (ROOT / 'assets' / 'course-extra' / 'en.txt').read_text(encoding='utf-8')
    live = {b.split('\n')[0].strip(): sum(bool(re.match(r'[FPCXSL]: ', l)) for l in b.split('\n')) for b in re.split(r'^# ', extra, flags=re.M)[1:]}
    for x in cat:
        src, bank = ROOT / 'training' / 'src' / f"{x['slug']}.json", ROOT / 'training' / 'banks' / f"{x['slug']}.json"
        if src.exists(): x['slides'] = len(json.loads(src.read_text(encoding='utf-8'))['slides']) + live.get(x['slug'], 0)
        for l in ('ru', 'az'):
            page = ROOT / 'training' / x['slug'] / l / 'index.html'
            m = page.exists() and re.search(r'const DATA = (\{.*?\});\n', page.read_text(encoding='utf-8'), re.S)
            if m: x['title_' + l] = json.loads(m.group(1))['course']['title']
        if bank.exists(): x['questions'] = len(json.loads(bank.read_text(encoding='utf-8'))['questions'])
    cj.write_text(json.dumps(cat, indent=1, ensure_ascii=False), encoding='utf-8')
    print('patches applied')

if __name__ == '__main__':
    main()
