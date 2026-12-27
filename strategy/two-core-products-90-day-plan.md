# QHSE Expert — Two Core Products Strategy
**Prepared:** 27 December 2026  
**Scope:** Global organic growth, product positioning and conversion priorities  
**Status:** Strategy branch only; no live-site deployment made.

## Executive direction
QHSE Expert should be positioned around exactly two primary product pillars:

1. **AI QHSE Document Generator** — structured inputs that produce complete, technically credible, editable QHSE documents for competent human review.
2. **QHSE Training** — practical self-study courses, knowledge checks and transparent completion records.

Everything else (guides, free resources, jobs, consulting, document samples) is supporting content or a secondary service. It must not compete visually with the two main products.

## Evidence baseline — Google Search Console
Domain property `sc-domain:qhseexpert.com`, last 28 days, retrieved 27 Dec 2026:
- 44 clicks
- 2,222 impressions
- 1.98% CTR
- Average position 36.22

The URL-prefix property `https://qhseexpert.com/` separately reports 85 clicks, 4,301 impressions, 1.98% CTR and average position 30.39. **Do not add these totals**: they are different Search Console properties and their coverage overlaps.

Domain property country examples:
- Azerbaijan: 229 impressions, 18 clicks, avg position 8.11
- United Kingdom: 452 impressions, 2 clicks, avg position 61.05
- Russia: 204 impressions, 1 click, avg position 11.22
- Kazakhstan: 94 impressions, 2 clicks, avg position 7.45
- UAE: 77 impressions, 3 clicks, avg position 28.51
- India: 57 impressions, 4 clicks, avg position 21.37

Domain property page examples:
- `/free-hse-courses/`: 83 impressions, 10 clicks, avg position 19.55
- `/jobs/`: 106 impressions, 6 clicks, avg position 7.73
- `/`: 82 impressions, 4 clicks, avg position 9.17
- `/ru/`: 52 impressions, 3 clicks, avg position 6.54
- `/az/documents/`: 6 impressions, 2 clicks, avg position 3.17
- `/ru/guides/ltifr-and-trir-formulas-worked-examples-and-how-to-use-them/`: 164 impressions, 2 clicks, avg position 8.49

Search Console currently returns low-volume impressions for some relevant course terms (e.g. “hot work course online”, “incident investigation course”, “HSE courses”, “ISO 45001 internal auditor training online”). These are early signals, not proof of strong demand or stable rankings.

## Existing product/site assets observed
- Dedicated AI generator landing page: `/ai/`, indexable, canonical set, title: “AI Documents: Create HSE and Quality Documents Online”.
- Training catalogue contains 32 courses in `training/courses.json`.
- Free HSE courses page already attracts clicks.
- Main homepage content currently exposes multiple digital/service cards (AI Documents, QHSE Platform, online training and other services). Simplify the visual hierarchy to two primary offers.
- README still describes four focus areas (ISO kits, training, tender documentation and turnkey ISO consulting); this conflicts with the new two-pillar direction and should be updated.

## Positioning and information architecture
### Pillar A — AI QHSE Document Generator
Primary CTA: **Create a QHSE document**
Supporting promise: enter project, activity, site, equipment, workforce and applicable requirements in structured fields; receive a complete document draft with assumptions, missing information and review prompts clearly flagged.
Priority document families:
- Risk Assessment / JSA / JHA
- Method Statement / Safe Work Method Statement
- HSE Plan / Project HSE Plan
- Emergency Response Plan
- Inspection and Test Plan (ITP) / inspection checklists
- Toolbox Talk / briefing
- Permit-related supporting documents
- Incident investigation and corrective action reports
SEO landing-page clusters should target document intent (generator, builder, examples, workflow), not just generic “HSE services”.

### Pillar B — QHSE Training
Primary CTA: **Browse courses**
Supporting promise: practical, self-paced training with lessons, assessment and clear explanation of what the certificate does and does not represent.
Priority course clusters:
- HSE fundamentals and workplace safety
- Risk assessment and JSA
- Incident investigation / root cause analysis
- Permit to Work / LOTO / confined space / work at height / H2S
- ISO 9001, ISO 14001 and ISO 45001 awareness and internal auditor learning
- QA/QC inspection skills (welding, coating, bolting, calibration, traceability, EN 1090)
Create category pages and course pages with distinct learning outcomes, intended audience, prerequisites, duration, assessment, syllabus and certificate disclaimer.

## Homepage changes recommended
1. Hero presents only the two products, side-by-side or as two equally clear cards.
2. Make AI Document Generator and Training the only primary navigation/hero actions.
3. Move QHSE Platform beta, jobs, consulting, templates and guides into “Resources / Other services” rather than competing as core products.
4. Explain document generator workflow in 3–4 steps and show real sample outputs.
5. Explain course workflow, course catalogue, free sample lesson and certificate verification.
6. Add cross-sell: course pages link to relevant document-generator workflows; generated-document pages link to training for the same topic.
7. Use real product screenshots and genuine course previews; avoid generic AI imagery as the main proof.

## SEO priorities — next 90 days
### First 2 weeks: foundation
- Confirm the correct Search Console property and verify domain ownership; retain both property reports separately.
- Export query/page/country reports monthly and annotate changes.
- Check indexability, canonical, hreflang, sitemap coverage, redirects and 404/soft-404 status for key product pages.
- Add/validate Product or SoftwareApplication structured data only where accurate; add Course structured data only for actual course pages and supported fields. Do not mark completion certificates as accredited qualifications.
- Set conversion events: generator CTA click, generator start, successful generation, signup, course view, course start, exam completion, certificate checkout/payment.
- Ensure privacy notice explains processing of uploaded client documents and retention; never imply confidential client files are used for model training unless that is factually true.

### Weeks 3–6: commercial landing pages
- Improve `/ai/` around the exact generator workflow, output samples, supported document types, review controls, limitations and CTA.
- Build/strengthen dedicated pages for the top 4 generator intents: risk assessment, method statement, HSE plan and emergency response plan.
- Improve `/free-hse-courses/` as the free-to-paid training entry point; make course categories and next steps clear.
- Build category landing pages for ISO training, core HSE training and QA/QC training.
- Add internal links from high-impression guides to relevant generator and training pages.

### Weeks 7–12: expand only what converts
- Expand country/language targeting after reviewing country-level impressions and actual conversion rates.
- Prioritise English globally; improve Azerbaijani and Russian pages where genuine translation and support exist.
- Publish one high-quality supporting guide per major product cluster, each linking to the product and not competing with it.
- Review Search Console query growth, product activation and paid conversion monthly; prune or consolidate thin/overlapping pages.

## Measurement targets (initial operating targets, not forecasts)
Track weekly:
- Organic clicks and impressions by property (never combine overlapping property totals).
- Non-brand clicks to `/ai/` and training pages.
- CTR and average position for product-intent queries.
- Generator start-to-success rate.
- Course page-to-start and start-to-completion rates.
- Checkout conversion and revenue by product.
- Leads / demo requests from corporate training and team document use.

## Product-page visibility gap — additional Search Console check
Domain property, last 28 days:
- `/ai/`: 1 impression, 0 clicks, average position 9.0. This is far too little data to conclude the page ranks well; the key issue is that Google has almost no observed exposure for the generator landing page.
- `/free-hse-courses/`: 83 impressions, 10 clicks, average position 19.55.
- `/training/permit-to-work/`: 37 impressions, 1 click, average position 13.11.
- `/training/hot-work-fire-prevention/`: 36 impressions, 0 clicks, average position 75.64.
- `/training/incident-investigation-root-cause-analysis/`: 20 impressions, 0 clicks, average position 69.95.
- `/hse-training-baku/`: 14 impressions, 0 clicks, average position 15.64.

**Immediate implication:** the training area already has more search visibility than the AI generator page. Generator SEO should start with indexability/internal links and a clearer topic cluster around specific document types. Training SEO should improve the course pages already receiving impressions, especially Permit to Work, Hot Work and Incident Investigation, with stronger intent-matched titles, learning outcomes and internal links from relevant guides.

## Guardrails
- Do not claim that QHSE Expert certificates are OSHA/IOSH/NEBOSH or government-accredited unless formal approval exists. The current site disclaimer correctly distinguishes a QHSE Expert completion certificate from an accredited qualification; preserve and make this clear.
- Generated risk assessments, method statements and emergency plans are drafts requiring competent site-specific review, approval and validation. The product must expose assumptions and missing inputs rather than invent site facts.
- Do not delete legacy URLs merely to simplify navigation. Map each URL to a relevant replacement with a 301 where server/platform support exists; otherwise use deliberate static redirect pages and update internal links/sitemaps.
- Do not deploy changes to production without a build/test pass and a review of affected URLs.

## Immediate implementation queue
1. Update repository/product positioning documentation to the two-pillar strategy.
2. Audit the current homepage navigation and card order against this strategy.
3. Audit `/ai/` conversion path and structured-input requirements.
4. Audit all 32 course records for title, audience, learning outcomes, syllabus depth, duration, assessment and certificate wording.
5. Build and validate changes on a branch; merge/deploy only after tests and route checks.

## Implementation progress — 27 December 2026
The first implementation tranche is now committed on branch `strategy/two-core-products-2026-12` and is available for review in draft PR #15.

Completed in the branch:
- Repositioned the EN/AZ/RU homepages around the AI QHSE Document Generator and QHSE Training as the two primary products.
- Removed the QHSE Platform beta item from primary homepage navigation and the core-product presentation.
- Updated homepage title/description metadata and Open Graph copy in the SEO generator source so future builds preserve the new positioning.
- Updated EN/AZ/RU homepage content dictionaries.
- Added cross-links between the AI generator and free training catalogue, including localized generated course catalogue pages.
- Added a visible competent-person review warning to the AI generator FAQ.
- Updated the course-page generator source so future rebuilds preserve the cross-link.

Validation: GitHub Actions **Site check** passed on the latest branch head, including SEO syntax, AI product landing checks, AI template engine tests, Cloudflare Pages function syntax, generated-page metadata/canonical/internal-link checks, and generated-page consistency.

Production status: **not deployed**. The pull request remains a draft pending visual review of the three language homepages and approval to merge.
