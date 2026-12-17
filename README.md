# QHSE Expert

Website of QHSE Expert (https://qhseexpert.com) - Vugar Hasanov, QHSE consultant.

News section removed (Dec 2026). Content arrays (ARTICLES, EPISODES) in index.html are updated daily by the site agent.

## SEO pages
Static pages in /documents, /news, /guides, /kits (and /az, /ru copies) plus sitemap.xml and urls.txt are generated from the data arrays in index.html.
After any content change run: `node tools/build-pages.js` and commit everything.
After adding new documents (DOCS + sample PDF) first run `python3 tools/extract-doc-contents.py` so the page gets its "What is inside" list.
AZ/RU document pages are noindex and not in the sitemap (they duplicate the EN pages); keep it that way unless they get real translations.
