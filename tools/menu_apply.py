"""One-off: connect tools/menu.py to the current site (site check, old menu script, home page router).
Stops without changing anything further if a file no longer looks as expected."""
import pathlib, re

root = pathlib.Path(__file__).resolve().parent.parent


def read(path):
    return (root / path).read_bytes().decode("utf-8")


def write(path, text):
    (root / path).write_bytes(text.encode("utf-8"))


# Home page router: a link to a block inside a view opens that view and scrolls to the block.
for name in ("assets/home.js", "assets/home-az.js", "assets/home-ru.js"):
    s = read(name)
    old = 'if (!PAGES.includes(pg)) pg = "home";'
    assert s.count(old) == 1, (name, "router")
    s = s.replace(old, 'let target = null;\n'
                       '  if (!PAGES.includes(pg)) {\n'
                       '    target = document.getElementById(pg);\n'
                       '    const view = target && target.closest("[data-pg]");\n'
                       '    pg = view ? view.dataset.pg.split(" ")[0] : "home";\n'
                       '  }')
    a = s.index("function route() {")
    b = s.index('window.addEventListener("hashchange", route);', a)
    body = s[a:b]
    assert body.count("window.scrollTo(0, 0);") == 1, (name, "scroll")
    body = body.replace("window.scrollTo(0, 0);", "window.scrollTo(0, 0);\n  if (target) setTimeout(() => target.scrollIntoView(), 60);")
    write(name, s[:a] + body + s[b:])

# Site check: the kits link now lives in the shared menu, and the menu itself is checked.
s = read("tools/check-site.py")
s, a = re.subn(r"menu = re\.search\(r'<div id=\"navlinks\">.*?\n(\s+)if not menu or 'href=\"#kits\"' not in menu\.group\(1\):",
               lambda m: "menu = re.search(r'<!--qmenu-->(.*?)<!--/qmenu-->', html, re.S)\n" + m.group(1) + "if not menu or 'href=\"#kits\"' not in menu.group(1):", s, flags=re.S)
s, b = re.subn(r'(print\(f"Checked \{n\} pages)', lambda m: "# Every page carries the same, complete site menu (tools/menu.py).\nsys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))\nimport menu as site_menu\nerrors += site_menu.check()\n" + m.group(1), s)
assert a == 1 and b == 1, ("check-site.py", a, b)
write("tools/check-site.py", s)

# The script that is run after builds now adds the shared menu instead of the old one.
s = read("tools/add-nav.py")
logo = s[s.index("TOPLOGO = "):s.index("def brand(s):")]
brand = s[s.index("def brand(s):"):s.index("n = 0\nfor f in root.rglob")]
tail = s[s.rindex("for f in root.rglob"):s.index('print("nav added to"')]
write("tools/add-nav.py", '#!/usr/bin/env python3\n'
      '"""Run after any build: python3 tools/add-nav.py. The site menu itself lives in tools/menu.py;\n'
      'this adds it to every page, then the logo and favicon links."""\n'
      'import re, pathlib\nimport menu\n'
      'root = pathlib.Path(__file__).resolve().parent.parent\n'
      'menu.main()\n' + logo + brand + tail)
print("connected")
