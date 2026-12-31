import pathlib, sys
ROOT = pathlib.Path(sys.argv[1])

def sub(rel, old, new):
    f = ROOT / rel
    s = f.read_bytes().decode("utf-8")
    assert s.count(old) == 1, (rel, old[:60], s.count(old))
    f.write_bytes(s.replace(old, new).encode("utf-8"))

m = "tools/menu.py"
s = (ROOT / m).read_bytes().decode("utf-8")
a = s.index('    (("Documents", "')
b = s.index('    (("Training", "')
nl = "\r\n" if "\r\n" in s else "\n"
group = '''    (("Products", "Məhsullar", "Продукты"), [
        ("🛒", ("All products", "Bütün məhsullar", "Все продукты"), ("Everything we sell, with prices", "Satdığımız hər şey qiymətləri ilə", "Всё, что мы продаём, с ценами"), "/products/"),
        ("🗂️", ("ISO kits", "ISO dəstləri", "ISO-комплекты"), ("ISO 9001 and 45001 templates", "ISO 9001 və 45001 şablonları", "Шаблоны ISO 9001 и 45001"), "#kits"),
        ("🏆", ("Win the Tender", "Tender paketi", "Тендерный пакет"), ("Gap check of your bid", "Tender sənədlərinin yoxlanması", "Проверка тендерных документов"), "/win-tender/"),
        ("🎯", ("Career Hub", "Karyera", "Карьера HSE"), ("Interview packs and books", "Müsahibə və kitablar", "Собеседования и книги"), "/career/"),
    ]),
'''.replace("\n", nl)
s = s[:a] + group + s[b:]
career = next(l for l in s[s.index('(("Resources"'):].splitlines(True) if '"/career/"' in l)
i = s.index(career, s.index('(("Resources"'))
s = s[:i] + s[i + len(career):]
(ROOT / m).write_bytes(s.encode("utf-8"))

sub("tools/check-site.py", "errors += site_menu.check()\n" if b"\r\n" not in (ROOT / "tools/check-site.py").read_bytes() else "errors += site_menu.check()\r\n",
    "errors += site_menu.check()\n"
    "# 30.12: what we sell was spread over several menus. It is all on /products/, with the same prices.\n"
    'errors += __import__("importlib").import_module("products-page").check()\n')

sub("tools/build-pages.js", 'for (const r of ["/career/", "/ru/career/", "/az/career/"]) urls.push({ loc: SITE + r });',
    'for (const r of ["/career/", "/ru/career/", "/az/career/"]) urls.push({ loc: SITE + r });\n'
    'for (const r of ["/products/", "/ru/products/", "/az/products/"]) urls.push({ loc: SITE + r });')

new = ["/products/", "/ru/products/", "/az/products/"]
last = "<url><loc>https://qhseexpert.com/az/career/</loc></url>"
sub("sitemap.xml", last, last + "".join(f"\n<url><loc>https://qhseexpert.com{u}</loc></url>" for u in new))
last = "https://qhseexpert.com/az/career/\n"
sub("urls.txt", last, last + "".join(f"https://qhseexpert.com{u}\n" for u in new))
