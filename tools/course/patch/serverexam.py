#!/usr/bin/env python3
"""Switch course pages (and the page template) to the server-side exam. Safe to run again."""
import pathlib, re
ROOT = pathlib.Path(__file__).resolve().parents[3]
pages = [p for p in (ROOT / 'training').rglob('index.html') if 'const QB' in p.read_text(encoding='utf-8')]
pages.append(ROOT / 'tools' / 'course' / 'page-template.html')

def sub(h, old, new, page):
    assert h.count(old) == 1, (page, old[:60], h.count(old))
    return h.replace(old, new)

for p in pages:
    h = p.read_text(encoding='utf-8')
    if 'QEExam' in h: continue
    h, n = re.subn(r'const QB = JSON\.parse\(decodeURIComponent\(escape\(atob\("[^"]*"\)\)\)\);\n', '', h); assert n == 1, p
    h = sub(h, 'document.getElementById("begin").onclick = () => {', 'document.getElementById("begin").onclick = async () => {', p)
    # draw the paper on the server; count the attempt only once it has arrived
    h = sub(h, '  store.set("', '  const qs = await QEExam.start({name, email:mail, company:document.getElementById("fcomp").value.trim()}, document.getElementById("begin"), msg);\n  if (!qs) return;\n  store.set("', p) if h.count('  store.set("') == 1 else h.replace('  store.set("', '  const qs = await QEExam.start({name, email:mail, company:document.getElementById("fcomp").value.trim()}, document.getElementById("begin"), msg);\n  if (!qs) return;\n  store.set("', 1)
    h, n = re.subn(r'  paper = \[\];\n  for \(const p in PLAN\)[^\n]*\n  paper = shuffle\(paper\)[^\n]*\n', '  paper = qs;\n', h); assert n == 1, p
    h = sub(h, 'function finish(){\n  if (document.getElementById("submit").hidden) return;\n  let score = 0;\n',
            'async function finish(){\n  const button = document.getElementById("submit");\n  if (button.hidden || button.disabled) return;\n  const res = await QEExam.submit(paper.map((_, n) => { const c = document.querySelector(`input[name=q${n}]:checked`); return c ? +c.value : null; }), button);\n  if (!res) return;\n  res.review.forEach((r, n) => Object.assign(paper[n], r));\n  let score = 0;\n', p)
    h = sub(h, 'const ok = c && +c.value === q.a;', 'const ok = q.ok;', p)
    h = sub(h, 'w.hidden = false;', 'w.hidden = q.a === undefined;', p)
    h, n = re.subn(r'const d = new Date\(\), date = d\.toISOString\(\)\.slice\(0, 10\);\n  const id = [^\n]*\n', 'const date = res.date, id = res.id;\n', h); assert n == 1, p
    # payment only through the server, which checks the pass record
    h = sub(h, 'window.open(a.href, "_blank", "noopener");', 'alert(QEExam.msg.pay);', p)
    h = h.replace('href="https://buy.polar.sh/polar_cl_46Za8Eol7ecvgJxLEeXof999wjyDd2Zb5kFiA0l0bol?customer_email=${encodeURIComponent(mail)}"', 'href="#pay"')
    h = sub(h, '<script src="/assets/exam-steps.js', '<script src="/assets/exam-server.js?v=1"></script>\n<script src="/assets/exam-steps.js', p)
    p.write_text(h, encoding='utf-8')
print(len(pages), 'files switched')
