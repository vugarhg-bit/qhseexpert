#!/usr/bin/env python3
"""Apply content patches to training/src/*.json and inject slides and exam into the built pages in place.
q-<lang>.txt:      '# slug' then 'N j new text'  (question N, wrong option j replaced)
x-<lang>.txt:      '# slug' then 'N j + suffix'  (wrong option j lengthened, after q-<lang>.txt)
n-<lang>.txt:      '# slug' then 'part | question | right | wrong | wrong | wrong | why'
s-<lang>.txt:      '# slug' then slide lines (inserted before the key-rules slide)
  K: title | heading::text | ...            cards
  T: title | col;col;col | a;b;c | ...      table
  B: title | item | item                    bullets
"""
import json, re, base64, pathlib, sys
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

def main():
    problems = []
    for lang in ('en', 'ru', 'az'):
        Q, S = blocks(f'q-{lang}.txt'), blocks(f's-{lang}.txt')
        for k, v in blocks(f'x-{lang}.txt').items(): Q[k] = Q.get(k, []) + v
        N = blocks(f'n-{lang}.txt')
        for k, v in blocks(f'y-{lang}.txt').items(): S[k] = S.get(k, []) + v      # extra slides
        for slug in sorted(set(Q) | set(S) | set(N)):
            src = ROOT / 'training' / 'src' / (slug + ('' if lang == 'en' else '.' + lang) + '.json')
            c = json.loads(src.read_text(encoding='utf-8'))
            for line in Q.get(slug, []):
                n, j, text = line.split(' ', 2); n, j = int(n), int(j)
                q = c['questions'][n]
                if text.startswith('+'):          # lengthen a wrong option
                    if j != q['a'] and not q['o'][j].endswith(text[1:]): q['o'][j] += text[1:]
                    continue
                if j == q['a'] or text.strip().lower() in [o.strip().lower() for o in q['o']] and q['o'][j] != text:
                    problems.append(f'{lang} {slug} q{n}: option {j} is the answer or a duplicate'); continue
                q['o'][j] = text.strip()
            if slug in S:
                c['slides'] = [s for s in c['slides'] if not s['id'].startswith('deep-')]
                new = [mk(l, i + 1) for i, l in enumerate(S[slug])]
                at = next((i for k in ('rules', 'statement', 'end') for i, s in enumerate(c['slides']) if s['layout'] == k), len(c['slides']))
                c['slides'][at:at] = new
            if slug in N:          # situational questions: part | question | right | wrong | wrong | wrong | why
                c['questions'] = [q for q in c['questions'] if not q.get('sit')]
                for k, line in enumerate(N[slug]):
                    part, text, right, *wrong, why = [x.strip() for x in line.split(' | ')]
                    assert len(wrong) == 3, line
                    a = (len(slug) + k) % 4; o = wrong[:a] + [right] + wrong[a:]
                    c['questions'].append({'part': int(part), 'q': text, 'o': o, 'a': a, 'why': why, 'sit': True})
            src.write_text(json.dumps(c, ensure_ascii=False, indent=1), encoding='utf-8')
            page = ROOT / 'training' / slug / ('index.html' if lang == 'en' else lang + '/index.html')
            h = page.read_text(encoding='utf-8')
            m = re.search(r'const DATA = (\{.*\});\n', h)
            data = json.loads(m.group(1))
            B.CUR.clear(); B.CUR.update(c); B.LANG[0] = lang
            data['slides'] = [re.sub(r'<aside>.*?</aside>', '', B.slide(s, i), flags=re.S) for i, s in enumerate(c['slides'])]
            data['notes'] = [s.get('notes', '') for s in c['slides']]; data['titles'] = [s['title'] for s in c['slides']]
            h = h[:m.start(1)] + json.dumps(data) + h[m.end(1):]
            b64 = base64.b64encode(json.dumps(c['questions']).encode()).decode()
            h, k = re.subn(r'(const QB = JSON\.parse\(decodeURIComponent\(escape\(atob\(")[^"]+', lambda m: m.group(1) + b64, h); assert k == 1
            page.write_text(h, encoding='utf-8')
    print('\n'.join(problems) or 'patches applied')

if __name__ == '__main__':
    main()
