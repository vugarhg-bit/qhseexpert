# Builds local SEO landing pages (EN) for Baku search intents. Run: python3 tools/local/build-local.py
import json, os, html
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
WA = "https://wa.me/994506287731"
PAGES = [
 {"slug": "hse-training-baku", "title": "HSE Training in Baku, Azerbaijan — Courses with Certificate",
  "desc": "HSE training in Baku: online HSE courses with exam and verifiable certificate, plus on-site HSE training and toolbox talks for companies in Azerbaijan. In English, Azerbaijani and Russian.",
  "h1": "HSE training in Baku and across Azerbaijan",
  "lead": "Practical HSE training for workers, supervisors and HSE teams — online with a verifiable certificate, or delivered on site for your company in Baku and the regions.",
  "service": "HSE training",
  "sections": [
   ("Online HSE courses with exam and certificate", "Every course on qhseexpert.com is free to study: slides, examples and a 20-question exam. If you pass, you can register a certificate with a QR code that anyone can verify online. Topics include work at height, permit to work, lifting operations, fire safety, risk assessment, incident investigation, ISO 45001 awareness and more, with new courses added regularly.", [("Browse the online courses", "/#training"), ("Verify a certificate", "/verify/")]),
   ("On-site HSE training for companies", "For contractors, factories and project teams in Baku we run training at your site or office: HSE induction, supervisor HSE leadership, permit to work, working at height, lifting, risk assessment and job safety analysis, incident reporting and investigation, toolbox talks. Content is adapted to your activities, your procedures and your client's requirements.", None),
   ("Languages and format", "Training is delivered in English, Azerbaijani or Russian. Short toolbox-talk formats work for crews on site; longer sessions with exercises suit supervisors and HSE staff. Our SafeToon animated safety films can be added to keep crews engaged.", [("SafeToon safety films", "/#safetoon")]),
   ("Why QHSE Expert", "Training is designed by an ISO 9001 and ISO 45001 Lead Auditor with 25+ years in Quality and HSE on oil and gas, EPC, energy and construction projects in Azerbaijan and abroad — so examples come from real sites, not textbooks.", None)],
  "faq": [("Are the online courses free?", "Studying the course and taking the exam are free. Registering a verifiable certificate costs $20."),
          ("Can you train our crew on site in Baku?", "Yes. Send a request with the number of people, topics, language and preferred dates, and we will propose a programme and a price."),
          ("Which languages are available?", "English, Azerbaijani and Russian.")]},
 {"slug": "hse-inspection-baku", "title": "HSE and QA/QC Site Inspection in Baku, Azerbaijan — Order Online",
  "desc": "Order an on-site HSE or QA/QC inspection in Baku and Azerbaijan online: agreed checklist, vetted inspector, time-stamped photo evidence and a signed report in your client portal.",
  "h1": "HSE and QA/QC site inspections in Baku",
  "lead": "Need a professional's eyes on your site in Baku or elsewhere in Azerbaijan? Order an inspection online and receive a signed report with photo evidence in your client portal.",
  "service": "HSE and QA/QC site inspection",
  "sections": [
   ("What we inspect", "HSE compliance against ISO 45001, your HSE plan and Azerbaijani requirements; construction progress and quality verification for owners, investors and banks; pre-insurance risk surveys; contractor and subcontractor HSE audits; QA/QC inspection and witness of ITP hold points; lifting equipment and certificates; environmental and waste checks.", [("Full service description", "/inspection/")]),
   ("How it works", "1. Send a request online with the site, the type of inspection and your requirements. 2. Receive a scope, price and date within 2 working days. 3. Agree the checklist and the named inspector. 4. The inspector visits the site and records findings with time-stamped, location-tagged photos. 5. Download the signed report in English, Azerbaijani or Russian from your client portal.", [("Order an inspection", "/portal/#new")]),
   ("Site access", "The client arranges unhindered access for the inspector: gate pass, site induction, permits and escort required by the site, and a site representative during the visit.", None),
   ("Who orders inspections", "Foreign owners and investors with projects in Azerbaijan, banks and leasing companies, insurers and brokers, and main contractors checking their subcontractors.", None)],
  "faq": [("Do you inspect outside Baku?", "Yes, across Azerbaijan. Georgia, Türkiye, Central Asia and the Gulf are possible on request; we confirm inspector availability in the quote."),
          ("How fast can you inspect?", "Standard requests are scheduled in the quote; urgent requests can be planned within 5 working days where an inspector is available."),
          ("In which language is the report?", "English, Azerbaijani or Russian — you choose when ordering.")]},
 {"slug": "hse-consultancy-baku", "title": "HSE Consultancy in Baku — ISO 45001, ISO 9001, ISO 14001 Consultant",
  "desc": "HSE and quality consultancy in Baku, Azerbaijan: ISO 45001, ISO 9001 and ISO 14001 implementation, gap analysis, internal audits, HSE documentation for tenders and HSE staffing.",
  "h1": "HSE and quality consultancy in Baku",
  "lead": "HSE, QMS and QA/QC support for companies in Azerbaijan — from a single procedure for a tender to a full ISO 45001, ISO 9001 or ISO 14001 management system ready for certification.",
  "service": "HSE and quality management consultancy",
  "sections": [
   ("ISO 45001, ISO 9001 and ISO 14001 implementation", "Gap analysis against the standard, a clear plan, the documented system (policies, procedures, forms, registers, KPIs), training for your team, internal audit and support until the certification audit. Integrated management systems are possible.", [("ISO template kits", "/#kits")]),
   ("HSE documentation for tenders and pre-qualification", "Contractor pre-qualification questionnaires, HSE plans, risk assessments, method statements, emergency response plans and the procedures operators in Azerbaijan expect from their contractors.", [("Document library with free previews", "/#documents")]),
   ("Audits and inspections", "Internal and pre-certification audits, contractor HSE audits and on-site HSE and QA/QC inspections ordered online.", [("Site inspections", "/inspection/")]),
   ("HSE staffing", "Vetted HSE managers, advisers, QA/QC inspectors and auditors for projects and shutdowns.", [("Specialists", "/#staffing")])],
  "faq": [("Who is the consultant?", "Vugar Hasanov, ISO 9001 and ISO 45001 Lead Auditor with 25+ years in Quality and HSE on oil and gas, EPC, energy and construction projects."),
          ("Is the first call free?", "Yes, the first 30-minute consultation call is free."),
          ("Do you work in Azerbaijani and Russian?", "Yes — English, Azerbaijani and Russian.")]},
]
CSS = open(os.path.join(ROOT, "assets", "portal.css")).read() if False else ""
def e(s): return html.escape(s, quote=True)
for p in PAGES:
    url = "https://qhseexpert.com/%s/" % p["slug"]
    ld = [{"@context": "https://schema.org", "@type": "Service", "name": p["service"], "serviceType": p["service"], "url": url,
           "areaServed": [{"@type": "City", "name": "Baku"}, {"@type": "Country", "name": "Azerbaijan"}],
           "provider": {"@type": "ProfessionalService", "name": "QHSE Expert", "url": "https://qhseexpert.com", "email": "info@qhseexpert.com", "telephone": "+994506287731",
                        "address": {"@type": "PostalAddress", "addressLocality": "Baku", "addressCountry": "AZ"}}},
          {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in p["faq"]]},
          {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "Home", "item": "https://qhseexpert.com/"}, {"@type": "ListItem", "position": 2, "name": p["h1"], "item": url}]}]
    secs = ""
    for h, t, links in p["sections"]:
        lk = "".join('<a class="btn line" href="%s">%s</a>' % (e(u), e(n)) for n, u in (links or []))
        secs += '<h2>%s</h2><p>%s</p>%s' % (e(h), e(t), ('<p>' + lk + '</p>') if lk else "")
    faq = "".join('<div class="card" style="margin:10px 0"><h3>%s</h3><p>%s</p></div>' % (e(q), e(a)) for q, a in p["faq"])
    others = "".join('<li><a href="/%s/">%s</a></li>' % (o["slug"], e(o["h1"])) for o in PAGES if o is not p)
    out = f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(p["title"])} | QHSE Expert</title><meta name="description" content="{e(p["desc"])}"><link rel="canonical" href="{url}">
<meta property="og:title" content="{e(p["title"])}"><meta property="og:description" content="{e(p["desc"])}"><meta property="og:url" content="{url}"><meta property="og:image" content="https://qhseexpert.com/thumb.png">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Unbounded:wght@500;600;700&family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/portal.css?v=3"><script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
<script data-goatcounter="https://qhseexpert.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script><script src="/assets/visits.js"></script>
</head><body>
<div class="top"><div class="w"><b>QHSE Expert</b><a href="/">Home</a><a href="/inspection/" class="hide-s">On-site inspection</a><a href="/portal/">Client portal</a><a href="/#contact" class="hide-s">Contact</a></div></div>
<main><p class="meta" style="font-size:14px"><a href="/">Home</a> › {e(p["h1"])}</p><span class="kick">Baku · Azerbaijan</span><h1>{e(p["h1"])}</h1><p class="lead">{e(p["lead"])}</p>
<p><a class="btn" href="{WA}?text={e("QHSE Expert: " + p["service"])}">Ask on WhatsApp</a><a class="btn dark" href="/#contact">Request a proposal</a></p>
{secs}<h2>Frequently asked questions</h2>{faq}<h2>Related services in Baku</h2><ul>{others}</ul>
<div class="cta"><p>QHSE Expert · Baku, Azerbaijan · info@qhseexpert.com · WhatsApp +994 50 628 77 31</p><a class="btn" href="/#contact">Contact us</a></div></main>
<footer>© QHSE Expert · <a href="/">qhseexpert.com</a> · info@qhseexpert.com · WhatsApp +994 50 628 77 31</footer>
</body></html>'''
    d = os.path.join(ROOT, p["slug"]); os.makedirs(d, exist_ok=True)
    open(os.path.join(d, "index.html"), "w").write(out)
print("built", len(PAGES))
