# QHSE Expert

Website of QHSE Expert (https://qhseexpert.com).

News section removed (Dec 2026). Content arrays (UI, SERVICES, KITS, ARTICLES, EPISODES, DOCS) live in assets/home.js. The localized homepage bundles assets/home-az.js and assets/home-ru.js retain reviewed AZ/RU labels.

## SEO pages
Static pages in /guides, /kits and /services (and /az, /ru copies) plus sitemap.xml and urls.txt are generated from the data arrays in assets/home.js.
After any content change run: `node tools/build-pages.js` and commit everything.
AZ/RU document pages are noindex and not in the sitemap (they duplicate the EN pages); keep it that way unless they get real translations.


## Site structure (Dec 2026)
The site has two primary product pillars: (1) AI QHSE Document Generator and (2) QHSE Training. Guides, free resources, document kits, jobs and consulting support these two core products and should not compete with them in the primary homepage/navigation hierarchy.
The single-document library (/documents), the specialists page and the separate tenders, experience and consultancy landing pages were removed or merged into /services/.
Tools/write-stubs.py writes small redirect pages for the old URLs (GitHub Pages has no server redirects).
