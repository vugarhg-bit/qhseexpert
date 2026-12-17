#!/usr/bin/env python3
"""Training course engine for qhseexpert.com.
Source: training/src/<slug>.json (format: training/src/README.md).
Run: python3 tools/course/build.py  -> training/<slug>/index.html, training/courses.json, course cards in index.html, site theme."""
import json, re, html, base64, pathlib, subprocess, sys
HERE = pathlib.Path(__file__).resolve().parent; ROOT = HERE.parent.parent
sys.path.insert(0, str(HERE)); import illus as I; import i18n as T
e = html.escape
CUR = {}; LANG = ['en']
CSS = """
h1,h2,h3,p,ul{margin:0;}
:root{--navy:#0E2F56;--deep:#081B33;--grn:#22B38F;--amb:#F5A623;--light:#F3F6F9;--ink:#13202F;--mute:#4A5868;--line:#D5DDE6;}
body{font-family:Inter,sans-serif;color:var(--ink);}
section{counter-increment:page;padding:128px 128px 160px;background:var(--light);display:flex;flex-direction:column;gap:32px;}
h2{font-family:Archivo,sans-serif;font-size:60px;font-weight:700;line-height:1.1;color:var(--deep);}
h3{font-family:Archivo,sans-serif;font-size:32px;font-weight:700;line-height:1.15;color:var(--deep);}
p{font-size:30px;line-height:1.4;}
.kicker{font-size:26px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:var(--grn);}
.foot{position:absolute;left:128px;bottom:64px;width:1664px;display:flex;justify-content:space-between;}
.foot p{font-size:24px;color:var(--mute);}
.dark .foot p{color:#9FB3C8;}
.dark{background:var(--deep);color:#F3F6F9;}
.dark h1,.dark h2{color:#FFFFFF;}
ul.list{font-size:34px;line-height:1.35;color:var(--ink);padding-left:44px;}
ul.list li{margin-bottom:18px;}
.cards{display:grid;grid-template-columns:1fr 1fr;gap:24px;}
.card{background:#FFFFFF;border-radius:16px;padding:20px 32px;border-top:8px solid var(--grn);display:flex;flex-direction:column;gap:8px;}
.card .txt{font-size:25px;line-height:1.32;color:var(--mute);}
.steps{display:flex;gap:24px;}
.step{flex:1;background:#FFFFFF;border-radius:16px;padding:32px;display:flex;flex-direction:column;gap:14px;}
.step .n{font-family:Archivo,sans-serif;font-size:30px;font-weight:700;color:var(--grn);}
.step .txt{font-size:27px;line-height:1.4;color:var(--mute);}
table.t{font-size:28px;color:var(--ink);width:100%;}
.cover h1{font-family:Archivo,sans-serif;font-size:120px;font-weight:800;line-height:1.02;color:#FFFFFF;width:1300px;}
.cover .sub{font-size:40px;color:#C9D6E3;}
.cover .meta{font-size:26px;color:#9FB3C8;}
.bar{width:160px;height:10px;background:var(--grn);border-radius:5px;}
.divider{justify-content:center;}
.divider .num{font-family:Archivo,sans-serif;font-size:200px;font-weight:800;color:var(--grn);line-height:1;}
.divider h2{font-size:72px;width:1400px;}
.statement{background:var(--navy);justify-content:center;}
.statement h2{font-size:72px;color:#FFFFFF;width:1500px;}
.statement .sub{font-size:34px;color:#C9D6E3;width:1450px;}
.quiz .qbox{background:#FFFFFF;border-radius:16px;padding:32px 44px;border-left:10px solid var(--amb);}
.quiz .q{font-size:36px;font-weight:600;line-height:1.3;color:var(--deep);}
.quiz .abox{background:#E3F6F0;border-radius:16px;padding:28px 44px;}
.quiz .a{font-size:32px;line-height:1.4;color:#0B5A46;}
.rules{display:grid;grid-template-columns:1fr 1fr;gap:12px 40px;}
.rule{display:flex;gap:20px;align-items:center;background:#FFFFFF;border-radius:14px;padding:10px 24px;}
.rule .n{font-family:Archivo,sans-serif;font-size:32px;font-weight:800;color:var(--grn);width:50px;}
.rule p{font-size:27px;font-weight:600;color:var(--deep);}
.end h1{font-family:Archivo,sans-serif;font-size:96px;font-weight:800;color:#FFFFFF;}
.end .sub{font-size:36px;color:#C9D6E3;}
.split{display:flex;gap:56px;align-items:flex-start;}
.split .col{flex:1;display:flex;flex-direction:column;gap:18px;}
.split .ill{width:600px;height:600px;flex:none;}
.split ul.list{font-size:31px;padding-left:40px;}
.split ul.list li{margin-bottom:14px;}
.item{background:#FFFFFF;border-radius:14px;padding:16px 26px;border-left:8px solid var(--grn);display:flex;flex-direction:column;gap:4px;}
.item .txt{font-size:25px;line-height:1.32;color:var(--mute);}
.cover .ill{position:absolute;right:128px;top:240px;width:600px;height:600px;}
.fragment{opacity:0;}
.fragment.visible{opacity:1;transition:opacity 400ms;}
"""

SVG_OK = re.compile(r'^<svg[\s>]', re.I)
BAD = re.compile(r'<script|\bon\w+\s*=|<foreignObject|<iframe|javascript:|(href|src)\s*=\s*["\']?https?:', re.I)
def art_for(s):
    if s.get('svg'):
        v = s['svg'].strip()
        if not SVG_OK.match(v) or BAD.search(v): raise ValueError('unsafe or invalid svg on slide ' + str(s.get('id')))
        return re.sub(r'^<svg', '<svg class="ill" width="600" height="600"', v, count=1)
    return I.ALL[s['img']]()

def foot(dark=False):
    return '<div class="foot"><p>' + e(CUR['code']) + ' · ' + e(CUR['title']) + ' · ' + T.SLIDE_UI[LANG[0]]['brand'] + '</p><p class="pg">%s</p></div>'

def split(s, t, f, notes):
    art = art_for(s)
    if 'items' in s:
        left = '<ul class="list">' + ''.join(f'<li>{e(x)}</li>' for x in s['items']) + '</ul>'
    else:
        pairs = s.get('cards') or s.get('steps')
        left = ''.join(f'<div class="item"><h3>{e(a)}</h3><p class="txt">{e(b)}</p></div>' for a, b in pairs)
    return f'<section id="{s["id"]}"><h2>{t}</h2><div class="split"><div class="col">{left}</div>{art}</div>{f}{notes}</section>'

def slide(s, i):
    L = s['layout']; t = e(s['title']); notes = '<aside>%s</aside>' % e(s.get('notes', '')) if s.get('notes') else ''
    pg = str(i + 1)
    f = foot() % pg
    if (s.get('img') or s.get('svg')) and L != 'cover':
        return split(s, t, f, notes)
    if L == 'cover':
        body = f'{art_for(s) if (s.get("img") or s.get("svg")) else ""}<p class="kicker">{T.SLIDE_UI[LANG[0]]["kicker"]} {e(CUR["code"])}</p><h1 style="width:1000px">{t}</h1><div class="bar"></div><p class="sub" style="width:980px">{e(s["sub"])}</p><p class="meta" style="width:980px">{e(s["meta"])}</p>'
        return f'<section id="{s["id"]}" class="dark cover" style="justify-content:center;">{body}{notes}</section>'
    if L == 'divider':
        return f'<section id="{s["id"]}" class="dark divider"><p class="num">{e(s["num"])}</p><h2>{t}</h2>{f}{notes}</section>'
    if L == 'statement':
        return f'<section id="{s["id"]}" class="dark statement"><div class="bar"></div><h2>{t}</h2><p class="sub">{e(s["sub"])}</p>{f}{notes}</section>'
    if L == 'end':
        return f'<section id="{s["id"]}" class="dark end" style="justify-content:center;"><div class="bar"></div><h1>{t}</h1><p class="sub">{e(s["sub"])}</p>{notes}</section>'
    if L == 'bullets':
        lis = ''.join(f'<li>{e(x)}</li>' for x in s['items'])
        return f'<section id="{s["id"]}"><h2>{t}</h2><ul class="list">{lis}</ul>{f}{notes}</section>'
    if L == 'cards':
        cs = ''.join(f'<div class="card"><h3>{e(a)}</h3><p class="txt">{e(b)}</p></div>' for a, b in s['cards'])
        return f'<section id="{s["id"]}"><h2>{t}</h2><div class="cards">{cs}</div>{f}{notes}</section>'
    if L == 'steps':
        n = len(s['steps'])
        cs = ''.join(f'<div class="step"><p class="n">{k+1:02d}</p><h3>{e(a)}</h3><p class="txt">{e(b)}</p></div>' for k, (a, b) in enumerate(s['steps']))
        return f'<section id="{s["id"]}"><h2>{t}</h2><div class="steps">{cs}</div>{f}{notes}</section>'
    if L == 'table':
        hd = ''.join(f'<th>{e(x)}</th>' for x in s['head'])
        rows = ''.join('<tr>' + ''.join(f'<td>{e(x)}</td>' for x in r) + '</tr>' for r in s['rows'])
        return f'<section id="{s["id"]}"><h2>{t}</h2><table class="t"><tr>{hd}</tr>{rows}</table>{f}{notes}</section>'
    if L == 'quiz':
        return (f'<section id="{s["id"]}" class="quiz"><p class="kicker">{T.SLIDE_UI[LANG[0]]["check"]}</p><h2>{t}</h2>'
                f'<div class="qbox"><p class="q">{e(s["q"])}</p></div>'
                f'<div class="abox fragment"><p class="a"><b>{T.SLIDE_UI[LANG[0]]["answer"]}</b>{e(s["a"])}</p></div>{f}{notes}</section>')
    if L == 'rules':
        rs = ''.join(f'<div class="rule"><p class="n">{k+1}</p><p>{e(x)}</p></div>' for k, x in enumerate(s['items']))
        return f'<section id="{s["id"]}"><h2>{t}</h2><div class="rules">{rs}</div>{f}{notes}</section>'
    raise ValueError(L)


LAYOUT_KEYS = {'cover':['sub','meta'],'divider':['num'],'statement':['sub'],'end':['sub'],'bullets':['items'],'cards':['cards'],
               'steps':['steps'],'table':['head','rows'],'quiz':['q','a'],'rules':['items']}

def validate(c):
    err = []
    for k in ['slug','code','title','subtitle','summary','duration','status','date','plan','slides','questions']:
        if k not in c: err.append('missing ' + k)
    if err: return err
    if not re.fullmatch(r'[a-z0-9-]+', c['slug']): err.append('bad slug')
    if not re.fullmatch(r'QE-[A-Z]{2,5}-\d{2}', c['code']): err.append('code must look like QE-ABC-01')
    n = len(c['slides'])
    if not 45 <= n <= 65: err.append(f'{n} slides; need 45-65')
    ids = [s.get('id') for s in c['slides']]
    if len(set(ids)) != n: err.append('duplicate slide ids')
    if c['slides'][0].get('layout') != 'cover': err.append('first slide must be cover')
    for s in c['slides']:
        for k in LAYOUT_KEYS.get(s.get('layout'), ['unknown layout']):
            if k not in s: err.append(f"slide {s.get('id')}: layout {s.get('layout')} needs {k}")
        if s.get('img') and s['img'] not in I.ALL: err.append(f"slide {s['id']}: unknown img {s['img']}")
        if s.get('svg'):
            try: art_for(s)
            except ValueError as x: err.append(str(x))
    q = c['questions']
    if len(q) < 40: err.append(f'{len(q)} questions; need at least 40')
    for i, x in enumerate(q):
        if len(x.get('o', [])) != 4 or not 0 <= x.get('a', -1) <= 3 or not x.get('why') or not x.get('q'):
            err.append(f'question {i+1}: needs q, 4 options, a 0-3, why')
        elif len(set(o.strip().lower() for o in x['o'])) != 4: err.append(f'question {i+1}: duplicate options')
    plan = {int(k): v for k, v in c['plan'].items()}
    if sum(plan.values()) != 20: err.append('plan must total 20 questions')
    for p, k in plan.items():
        have = sum(1 for x in q if x.get('part') == p)
        if have < k * 2: err.append(f'part {p}: {have} questions in bank, need at least {k*2} for {k} on the paper')
    return err

def scoped_css():
    out = []
    for m in re.finditer(r'([^{}]+)\{([^{}]*)\}', CSS):
        sel, body = m.group(1).strip(), m.group(2)
        if sel == ':root': out.append(f'{sel}{{{body}}}'); continue
        out.append(','.join('.canvas' if s.strip() == 'body' else '.canvas ' + s.strip() for s in sel.split(',')) + '{' + body + '}')
    return '\n'.join(out)

def langlinks(slug, lang, avail):
    if len(avail) < 2: return ''
    a = ''
    for l in ('en', 'ru', 'az'):
        if l not in avail: continue
        href = f'/training/{slug}/' + ('' if l == 'en' else l + '/')
        a += f'<a href="{href}" hreflang="{l}"' + (' aria-current="page" style="font-weight:800;text-decoration:underline"' if l == lang else '') + f'>{T.LANGS[l]}</a>'
    return a

def build(c, lang='en', avail=('en',)):
    CUR.clear(); CUR.update(c); LANG[0] = lang
    slides = [re.sub(r'<aside>.*?</aside>', '', slide(s, i), flags=re.S) for i, s in enumerate(c['slides'])]
    data = {'course': {k: c[k] for k in ('code','title','subtitle','duration')} | {'pass': 80},
            'slides': slides, 'notes': [s.get('notes', '') for s in c['slides']], 'titles': [s['title'] for s in c['slides']]}
    b64 = base64.b64encode(json.dumps(c['questions']).encode()).decode()
    t = (HERE / 'page-template.html').read_text(encoding='utf-8')
    rep = {'__DECKCSS__': scoped_css(), '__COURSE__': json.dumps(data), '__QB__': b64,
           '__PLAN__': json.dumps({int(k): v for k, v in c['plan'].items()}),
           '__TITLE__': e(c['title']), '__CODE__': e(c['code']), '__SLUG__': c['slug'],
           '__NS__': str(len(slides)), '__NP__': str(len(c['plan'])), '__STATUS__': e({'New': {'ru': 'Новый', 'az': 'Yeni'}.get(lang, 'New')}.get(c['status'], c['status']) if False else ({'ru': 'Новый', 'az': 'Yeni'}.get(lang, c['status']) if c['status'] == 'New' else c['status'])),
           '__LANG__': lang, '__PARTWORD__': T.PART_WORD[lang], '__LANGS__': langlinks(c['slug'], lang, avail)}
    if c.get('certSoon'):  # certificate purchase not open yet: show a disabled button
        t = re.sub(r'<p><a class="btn" id="payCert".*?</a></p>', '<p><span class="btn" id="payCert" aria-disabled="true" style="opacity:.65;cursor:default">Coming soon</span></p>', t, flags=re.S)
        t = t.replace('<li>Press <b>Pay $20 and get my certificate</b> and pay the registration fee by card (Visa, Mastercard).</li>', '<li>Official certificate registration for this course will open soon.</li>')
    if c.get('pro'):  # pro course: paid certificate with materials (own Polar product)
        t = t.replace('course and exam free · numbered certificate after registration ($20), verifiable online.', 'course and exam free · numbered, verifiable certificate with training partner QCS LLC after registration (USD 88, includes the manual and presentation).')  # pro_intro
        t = t.replace('Pay $20 and get my certificate', 'Pay $88: certificate, manual and presentation')
        t = t.replace('https://buy.polar.sh/polar_cl_46Za8Eol7ecvgJxLEeXof999wjyDd2Zb5kFiA0l0bol', 'https://buy.polar.sh/polar_cl_xWsfbCeTwJFZjIPSrpa5PNnqyUV6QwcD0u3RG1pJCn0')
        t = t.replace('pay the registration fee by card (Visa, Mastercard).', 'pay USD 88 by card (Visa, Mastercard). The price includes the course manual and presentation, which you can download after payment.')
        t = t.replace('a QHSE Expert awareness course. It is not an accredited qualification.', 'the QHSE Expert Internal Auditor professional course. It is not a Lead Auditor qualification.')
        t = t.replace(' onclick="return qePay(this,event)"', '')  # direct Polar checkout, no worker
        t = t.replace('customer_email=${encodeURIComponent(mail)}"', 'customer_email=${encodeURIComponent(mail)}&customer_name=${encodeURIComponent(name)}"')
        t = t.replace('<li>You return to this site automatically, and your certificate number is entered in the official register within a minute.</li>', '<li>After payment, e-mail your certificate number (shown below your preview) and the payment receipt to <b>info@qhseexpert.com</b>. We enter the number in the official register and confirm by e-mail.</li>')
        t = t.replace('<li>Then you can print or save the official certificate as a PDF without the watermark.</li>', '<li>Once it is registered, open it at qhseexpert.com/verify and print or save it as a PDF without the watermark.</li>')
    if lang != 'en': t = T.apply_ui(t, lang, soon=bool(c.get('certSoon')))
    for k, v in rep.items(): t = t.replace(k, v)
    if c['status'] == 'Approved': t = t.replace('<meta name="robots" content="noindex,nofollow">', '')
    out = ROOT / 'training' / c['slug'] / ('index.html' if lang == 'en' else lang + '/index.html')
    out.parent.mkdir(parents=True, exist_ok=True); out.write_text(t, encoding='utf-8')

ICONS = {  # simple 24x24 stroke icons, matched by keywords in slug/title
 'height':'<path d="M7 21V3M17 21V3M7 7h10M7 12h10M7 17h10"/>',
 'permit':'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 3v3h6V3M9 12l2 2 4-4M9 17h6"/>',
 'confined':'<circle cx="12" cy="14" r="7"/><path d="M5 14h14M12 3v4M9 5h6"/>',
 'lifting':'<path d="M4 4h16M12 4v6M9 10h6l-1 4h-4zM12 14v3a2 2 0 1 0 2 2"/>',
 'electrical':'<path d="M13 2 5 14h6l-1 8 8-12h-6z"/>',
 'loto':'<path d="M13 2 5 14h6l-1 8 8-12h-6z"/>',
 'hot':'<path d="M12 22c4 0 7-3 7-7 0-5-4-7-5-12-2 3-6 5-6 10-1-1-2-2-2-4-1 2-1 3-1 6 0 4 3 7 7 7z"/>',
 'fire':'<path d="M12 22c4 0 7-3 7-7 0-5-4-7-5-12-2 3-6 5-6 10-1-1-2-2-2-4-1 2-1 3-1 6 0 4 3 7 7 7z"/>',
 'hazard':'<path d="M12 3 2 20h20zM12 10v4M12 17h.01"/>',
 'risk':'<path d="M12 3 2 20h20zM12 10v4M12 17h.01"/>',
 'excavation':'<path d="M3 20h18M6 20l3-8h6l3 8M14 4l-3 8M14 4l4 2"/>',
 'h2s':'<path d="M4 15a4 4 0 0 1 3-6 6 6 0 0 1 11 2 3.5 3.5 0 0 1-1 7H7a3 3 0 0 1-3-3zM9 21h.01M13 21h.01"/>',
 'gas':'<path d="M4 15a4 4 0 0 1 3-6 6 6 0 0 1 11 2 3.5 3.5 0 0 1-1 7H7a3 3 0 0 1-3-3z"/>',
 'incident':'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
 'iso':'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
 'environment':'<path d="M5 21c0-9 6-15 15-16-1 9-7 15-15 16zM5 21l7-7"/>',
}
SHIELD = '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>'
def icon_for(c):
    k = (c['slug'] + ' ' + c['title']).lower()
    for w, path in ICONS.items():
        if w in k: return path
    return SHIELD

CARD = ('<article class="trcard course"><a class="trlink" href="/training/{slug}/" aria-label="{title}"></a>'
        '<div class="trhead"><i class="tric"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">{icon}</svg></i>'
        '<div><span class="trcode">{code}</span><h3>{title}</h3></div></div>'
        '<p>{summary}</p>'
        '<div class="trmeta"><span>{slides} slides</span><span>{duration}</span><span>20-question exam</span><span class="trgo">Start →</span></div></article>')

def cards(cat):
    out = []
    for c in cat:
        d = {k: e(str(v)) for k, v in c.items()}
        d['icon'] = icon_for(c)
        out.append(CARD.format(**d))
    return '\n'.join(out)

def parity(en, tr, lang):
    """A translation must keep the structure of the English source (ids, layouts, answer positions)."""
    err = []
    for k in ('slug', 'code', 'plan', 'status'):
        if tr.get(k) != en.get(k): err.append(f'{lang}: field {k} differs from English')
    if [(x['id'], x['layout']) for x in tr['slides']] != [(x['id'], x['layout']) for x in en['slides']]: err.append(f'{lang}: slide ids/layouts differ from English')
    if [(x['part'], x['a']) for x in tr['questions']] != [(x['part'], x['a']) for x in en['questions']]: err.append(f'{lang}: question parts/answer positions differ from English')
    return err

def main():
    cat, bad = [], 0
    src = ROOT / 'training' / 'src'
    langs = {}   # slug -> {lang: path}
    for f in sorted(src.glob('*.json')):
        m = re.fullmatch(r'(.+)\.(ru|az)\.json', f.name)
        if m: langs.setdefault(m.group(1), {})[m.group(2)] = f
    for f in sorted(src.glob('*.json')):
        if re.fullmatch(r'.+\.(ru|az)\.json', f.name): continue
        try: c = json.loads(f.read_text(encoding='utf-8'))
        except Exception as x: bad += 1; print('SKIPPED', f.name, 'invalid JSON:', x); continue
        err = validate(c)
        if err:
            bad += 1; print('SKIPPED', f.name, '\n  - ' + '\n  - '.join(err[:20])); continue
        trs = {}
        for lg, tf in langs.get(c['slug'], {}).items():
            try: tc = json.loads(tf.read_text(encoding='utf-8'))
            except Exception as x: bad += 1; print('SKIPPED', tf.name, 'invalid JSON:', x); continue
            err = validate(tc) + parity(c, tc, lg)
            if err: bad += 1; print('SKIPPED', tf.name, '\n  - ' + '\n  - '.join(err[:20])); continue
            trs[lg] = tc
        avail = ('en',) + tuple(sorted(trs))
        build(c, 'en', avail)
        for lg, tc in trs.items(): build(tc, lg, avail); print('built', c['slug'], lg)
        cat.append({k: c[k] for k in ('slug','code','title','summary','duration','status','date')} | ({'pro': True} if c.get('pro') else {}) | {'slides': len(c['slides']), 'questions': len(c['questions']), 'langs': list(avail)})
        print('built', c['slug'], len(c['slides']), 'slides,', len(c['questions']), 'questions', '| languages:', ','.join(avail))
    cat.sort(key=lambda x: (x['date'], x['code']), reverse=True)
    (ROOT / 'training' / 'courses.json').write_text(json.dumps(cat, indent=1, ensure_ascii=False), encoding='utf-8')
    idx = ROOT / 'index.html'; h = idx.read_text(encoding='utf-8')
    h2 = re.sub(r'<!--COURSES-->.*?<!--/COURSES-->', lambda m: '<!--COURSES-->\n' + cards([x for x in cat if not x.get('pro')]) + '\n<!--/COURSES-->', h, flags=re.S)
    if h2 != h: idx.write_text(h2, encoding='utf-8')
    subprocess.run([sys.executable, str(ROOT / 'tools' / 'apply-theme.py')], check=True, stdout=subprocess.DEVNULL)
    subprocess.run([sys.executable, str(ROOT / 'tools' / 'course' / 'seo-fix.py')], check=True)
    print(len(cat), 'courses in catalogue;', bad, 'skipped')
    __import__('subprocess').run([sys.executable, str(ROOT / 'tools' / 'add-nav.py')])
    return 1 if bad else 0

if __name__ == '__main__':
    sys.exit(main())
