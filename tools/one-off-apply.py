"""Remove the method statement pages from the site and the 'generator / library / how many' wording.
Usage: python apply.py <repo root>. Fails loudly if an expected text is missing."""
import pathlib, re, subprocess, sys

ROOT = pathlib.Path(sys.argv[1]).resolve()


def read(rel):
    return (ROOT / rel).read_bytes().decode("utf-8")


def write(rel, s):
    (ROOT / rel).write_bytes(s.encode("utf-8"))


def sub(rel, old, new, need=True):
    s = read(rel)
    if old not in s:
        if need:
            sys.exit(f"{rel}: text not found: {old!r}")
        return
    write(rel, s.replace(old, new))


# ---- 1. method statements leave the site; old addresses lead to the AI page
slugs = sorted(p.parent.name for p in (ROOT / "method-statements").glob("*/index.html"))
s = read("tools/menu.py")
s, n = re.subn(r'[ \t]*\("📋", \("Method statements".*?"/method-statements/"\),\r?\n', "", s)
if n != 1: sys.exit("menu item not found")
write("tools/menu.py", s)
sub("tools/write-stubs.py", 'print("redirect stubs written")',
    '# method statement pages were removed (owner, 30.12.2026)\n'
    f'for slug in ["", {", ".join(repr(x) for x in slugs)}]:\n'
    '    stub(root / "method-statements" / slug, "/ai/", "QHSE Expert AI Documents")\n'
    'print("redirect stubs written")')
sub("tools/build-pages.js", 'require("./ms-pages.js")({ page, esc });', "")
sub("tools/build-pages.js", r"|hse-staffing-azerbaijan\/)$/;", r"|hse-staffing-azerbaijan\/|method-statements\/.*)$/;")
(ROOT / "tools/ms-pages.js").unlink()
(ROOT / "tools/ms-pages.json").unlink()
for rel in ("sitemap.xml", "urls.txt"):
    write(rel, "".join(l for l in read(rel).splitlines(True) if "/method-statements/" not in l))

# ---- 2. the AI page
A = "ai/index.html"
s = read(A)
s, n = re.subn(r'<p[^>]*><a href="/method-statements/"[^>]*>Types of work and sample PDFs →</a></p>', "", s)
if n != 1: sys.exit("types of work link not found")
s, n = re.subn(r'<a href="/method-statements/">More examples</a>', "", s)
if n != 1: sys.exit("more examples link not found")
write(A, s)
sub(A, "DOCUMENT STUDIO", "ARTIFICIAL INTELLIGENCE")
sub(A, "146 types of work</span>", "AI</span>")
sub(A, "Template engine</span>", "Your layout</span>")
sub(A, "Choose one of 146 types of work, from", "Name the work, from")
sub(A, "Choose one of 89 project and system types, from", "Choose your project or system, from")
sub(A, "Choose one of 148 types of work or 215 general topics.", "Choose the work or a topic.")
sub(A, "Pro and Premium: our standard generator", "Pro and Premium: our standard AI")
sub(A, "made by the generator used on", "made by the AI used on")
sub(A, "What is an AI document generator for HSE and quality?", "How does AI create HSE and quality documents?")
sub(A, "Is there a free risk assessment or toolbox talk generator?", "Can I create a risk assessment or a toolbox talk for free?")
for old, new in [("AI risk assessment generator (JSA)", "AI risk assessment (JSA)"), ("AI method statement generator", "AI method statement"),
                 ("AI toolbox talk generator", "AI toolbox talk"), ("AI incident report generator", "AI incident report"),
                 ("AI training matrix generator", "AI training matrix")]:
    sub(A, old, new)
    for home in ("index.html", "az/index.html", "ru/index.html"):
        sub(home, old, new, need=False)

# ---- 3. home pages and their sources
META = {
    "AI generator for risk assessments, method statements, toolbox talks, document control, ISO audits and incident reports.":
        "AI for risk assessments, method statements, toolbox talks, document control, ISO audits and incident reports.",
    "hadisə hesabatı üçün AI generator.": "hadisə hesabatı üçün süni intellekt.",
    "ИИ-генератор оценки рисков, методов работ, инструктажей, управления документами, аудитов ISO и отчётов о происшествиях.":
        "Искусственный интеллект: оценка рисков, методы работ, инструктажи, управление документами, аудиты ISO и отчёты о происшествиях.",
}
homes = ["index.html", "az/index.html", "ru/index.html"]
jsfiles = ["assets/home.js", "assets/home-az.js", "assets/home-ru.js"]
for rel in homes + ["tools/build-seo.js", "ai/index.html"]:
    for old, new in META.items():
        sub(rel, old, new, need=False)
    sub(rel, "AI generator for HSE and quality documents", "Artificial intelligence for HSE and quality documents", need=False)
for rel, word in (("index.html", "Artificial intelligence"), ("az/index.html", "Süni intellekt"), ("ru/index.html", "Искусственный интеллект")):
    s, n = re.subn(r'(data-i="f2">)[^<]*(<)', rf"\g<1>{word}\g<2>", read(rel))
    if n != 1: sys.exit(rel + ": f2 not found")
    write(rel, s)
for rel in jsfiles:
    for old, new in [('f2:"AI generator",f3:"Word · Excel · PDF",sT:"What', 'f2:"Artificial intelligence",f3:"Word · Excel · PDF",sT:"What'),
                     ('f2:"AI generator",f3:"Word · Excel · PDF",sT:"Nə', 'f2:"Süni intellekt",f3:"Word · Excel · PDF",sT:"Nə'),
                     ('f2:"ИИ-генератор"', 'f2:"Искусственный интеллект"'),
                     ("üçün AI generator,", "üçün süni intellekt,"),
                     ("Search 260+ templates", "Search templates"), ("260+ şablonda axtarın", "Şablon axtarın"), ("Поиск по 260+ шаблонам", "Поиск по шаблонам"),
                     ("260+ real HSE", "Real HSE"), ('dLib:"Library at a glance"', 'dLib:"At a glance"'), ('dLib:"Kitabxana bir baxışda"', 'dLib:"Bir baxışda"'),
                     ('dLib:"Библиотека в цифрах"', 'dLib:"В цифрах"'), ('st3:"documents in the library"', 'st3:"documents"'),
                     ('st3:"kitabxanada sənəd"', 'st3:"sənəd"'), ('st3:"документов в библиотеке"', 'st3:"документов"'),
                     ('dT:"Document library"', 'dT:"Documents"'), ('dT:"Sənəd kitabxanası"', 'dT:"Sənədlər"'), ('dT:"Библиотека документов"', 'dT:"Документы"')]:
        sub(rel, old, new, need=False)
    s = read(rel)
    s = re.sub(r'(dP:"(?:260\+ )?)260\+ ', r"\1", s)
    write(rel, s)

for rel in homes:
    sub(rel, "üçün AI generator,", "üçün süni intellekt,", need=False)

# ---- 4. "document library" on the other pages and in the builders that write them
PHRASES = [("Document library with free previews", "Template kits with free previews"),
           ("Pulsuz nümunələrlə sənəd kitabxanası", "Pulsuz nümunələrlə sənəd dəstləri"),
           ("Библиотека документов с бесплатными образцами", "Комплекты шаблонов с бесплатными образцами"),
           ("Browse the document library", "Browse the template kits"), ("Browse the library", "Browse the documents"),
           ("Открыть библиотеку", "Открыть документы"), ("Kitabxananı aç", "Sənədləri aç"),
           ("Sənəd kitabxanası", "Sənəd dəstləri"), ("Библиотека документов", "Комплекты документов"), ("Document library", "Documents")]
for f in ROOT.rglob("*"):
    rel = f.relative_to(ROOT).as_posix()
    if not f.is_file() or f.suffix not in (".html", ".js"):
        continue
    if rel.startswith(("private/", "training/", "tools/course/", "tools/agents/", "assets/pdfjs/", ".git/", "worker/", "leadgen", "functions/")):
        continue
    s = t = read(rel)
    for old, new in PHRASES:
        t = t.replace(old, new)
    if t != s:
        write(rel, t)

# ---- 5. the AI application and server messages
APP = "ai/app/index.html"
sub(APP, "our standard AI generator", "our standard AI")
sub(APP, "made by our AI generator", "made by our AI")
sub(APP, "than our standard generator", "than our standard AI")
sub(APP, "by the standard AI generator", "by the standard AI")
sub(APP, "made by the standard generator", "made by the standard AI")
sub("functions/api/ai/generate.js", "The assessment generator is not available right now", "The assessment is not available right now")

# ---- 6. the check that keeps both mistakes from coming back
CHECK = r'''# Owner's rule (30.12.2026): the client sees artificial intelligence, not a generator put together from a library,
# and no count of how many works or documents it holds. Method statement pages were removed from the site.
MACHINE = re.compile("|".join([
    r"AI generator", r"ИИ-генератор", r"AI document generator", r"(standard|our) (AI )?generator",
    r"(assessment|statement|talk|matrix|report) generator", r"generator for (risk|HSE)", r"document studio", r"template engine",
    r"\b\d+\+? (types of work|project and system types|general topics)", r"\b260\+",
    r"document library", r"library at a glance", r"in the library", r"библиотек[аеуи] (документов|в цифрах)", r"в библиотеке",
    r"(sənəd )kitabxanası", r"kitabxanada sənəd", r"browse the library",
]), re.I)
for d, dirs, files in os.walk(ROOT):
    dirs[:] = [x for x in dirs if x not in {".git", "tools", "private", "node_modules", "training", "guides", "tests", "functions", "worker", "pdfjs"}]
    for name in files:
        rel = os.path.relpath(os.path.join(d, name), ROOT).replace(os.sep, "/")
        if not (name.endswith(".html") or re.match(r"assets/home(-\w\w)?\.js$", rel)):
            continue
        text = open(os.path.join(ROOT, rel), encoding="utf-8", errors="ignore").read()
        for m in MACHINE.finditer(re.sub(r"/\*.*?\*/|<style\b.*?</style>", " ", text, flags=re.S)):
            errors.append(f"{rel}: generator / library / count wording: {text[max(0, m.start() - 40):m.end() + 40]!r}")
        if 'href="/method-statements' in text:
            errors.append(f"{rel}: links to the removed method statement pages")
        if rel.startswith("method-statements/") and 'http-equiv="refresh"' not in text:
            errors.append(f"{rel}: method statement page is back (only a redirect may be here)")
for name in ("sitemap.xml", "urls.txt"):
    if "/method-statements" in open(os.path.join(ROOT, name), encoding="utf-8").read():
        errors.append(f"{name}: lists the removed method statement pages")
'''
marker = "# Every page carries the same, complete site menu (tools/menu.py)."
sub("tools/check-site.py", marker, CHECK + marker)

subprocess.run([sys.executable, "-I", str(ROOT / "tools/write-stubs.py")], check=True)
subprocess.run([sys.executable, "-I", str(ROOT / "tools/menu.py")], check=True)
print("done")
