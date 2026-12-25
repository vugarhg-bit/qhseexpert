# Training courses: source format and rules

Each course is one JSON file in this folder: `training/src/<slug>.json`.
`python3 tools/course/build.py` validates every file, builds `training/<slug>/index.html`
(slide player, exam, certificate), writes `training/courses.json` and the course cards on the home page
(between `<!--COURSES-->` markers in index.html). A file that fails validation is skipped and listed with its errors.

`work-at-height.json` is the reference course. Open it and copy its structure and level of detail.

## Fields

| Field | Example | Notes |
| --- | --- | --- |
| slug | `permit-to-work` | lowercase, digits, hyphens; also the URL |
| code | `QE-PTW-01` | `QE-` + 2–5 capital letters + `-01` |
| title | `Permit to Work` | |
| subtitle | `How permits control high-risk work` | one line |
| summary | one sentence listing the course topics | shown on the course card |
| duration | `1 h 30 min` | realistic self-study time: about 1.5–2 min per slide |
| status | `New` | `Pilot` or `New` until Vugar approves; then `Approved` |
| date | `2026-12-04` | date the course was added |
| plan | `{"1":3,"2":4,"3":5,"4":4,"5":2,"6":2}` | exam questions per part; must total 20 |
| slides | list | 45–130 slides, first one `cover` |
| questions | list | at least 40, and per part at least twice the number in `plan` |

## Slide layouts

Every slide has `id` (unique, lowercase-hyphen), `layout`, `title`, and `notes` (trainer notes, 1–3 sentences).

| layout | required fields |
| --- | --- |
| cover | `sub`, `meta`; optional `img` |
| divider | `num` ("01" … one per part) |
| bullets | `items`: 4–6 short lines |
| cards | `cards`: 4 pairs `[heading, text]` |
| steps | `steps`: 3–5 pairs `[heading, text]` |
| table | `head`: list, `rows`: list of lists (max 7 rows) |
| quiz | `q`, `a` (one knowledge check at the end of each part) |
| rules | `items`: 6–10 short rules |
| statement | `sub` (one strong message) |
| end | `sub` |

Pictures: add `"img": "<key>"` to a bullets, cards or steps slide to show it beside an illustration.
Library keys: ladder, scaffold, tower, mewp, abc, clearance, swing, falling, opening, rescue, pyramid, permit, hero.
Or add `"svg": "<svg viewBox=\"0 0 600 600\" ...>...</svg>"` with your own flat illustration:
no text, no scripts, no links, no external images; palette navy #0E2F56, deep #081B33, green #22B38F,
amber #F5A623, steel #9AA9B8, vest orange #F28C28, light #F3F6F9. Aim for 8–14 pictures per course.
Text beside a picture must be shorter (max 5 bullets or 4 cards/steps).

Text limits so slides do not overflow: title ≤ 70 characters, bullet ≤ 90, card text ≤ 140, table cell ≤ 60.

## Course structure

1. cover (`meta`: `QHSE Expert · Course <code>`), objectives (bullets), course map (table with parts and self-study minutes plus the 30 min exam)
2. 5–6 parts: divider → 6–9 content slides → quiz
3. key rules (rules), summary statement, end slide (`sub` tells the learner to open the exam tab)

## Questions

`{"part": 1, "q": "...", "o": ["A", "B", "C", "D"], "a": 2, "why": "one-sentence explanation"}`
`a` is the index (0–3) of the correct option. Spread correct answers across positions 0–3.

## Quality rules (mandatory)

- English, professional, practical: written for supervisors and workers on oil and gas, construction and industrial sites.
- Every technical figure (distances, limits, ratios, intervals, gas levels, voltages, temperatures) and every reference to a law or standard
  must be checked against an official source (ISO, OSHA, UK HSE, IOGP, manufacturer guidance) with a web search before it is used.
  Name the source in that slide's `notes`. If a figure cannot be confirmed, leave it out.
- No invented statistics, case studies, clients, testimonials or quotations. Real incidents only from official investigation reports (CSB, HSE, etc.), named correctly.
- Wrong options must be plausible and professional. No jokes.
- Do not put Vugar Hasanov's name on a course until he has approved it.
- Courses are "Certificate of Completion" courses. Never claim accreditation, licensing or equivalence to NEBOSH, IOSH, OSHA cards or lead auditor certification.
- Course pages carry `noindex` (from the page template) while the status is not `Approved`.

## Exam and question banks

This repository is public, so question banks are not stored here in the clear. They live in `training/banks/<name>.json`
(`{title, code, plan, questions}`, ignored by git) and, encrypted, in `worker/src/banks.enc.js`. The Worker marks the exam
and the pages hold no questions or answers. The key is the Worker secret `BANK_KEY`.

To change questions: `BANK_KEY=... node tools/course/banks.mjs unpack`, edit, `... pack`, commit, push to main.
Test with `node worker/test/exam.test.mjs`.

## Self-study

Learners study alone: there is no trainer. The `notes` of each slide are shown to the learner as "Explanation", so write
them to the learner: what the slide means, why it matters and a work example. `tools/course/patch/l-<lang>.txt`
(`slide-id|text`, `//` = new paragraph) holds rewritten lessons.

Use the ISO standards as the reference for ISO courses when the owner supplies them. Explain in your own words; never
copy their text into this repository and never commit the files.
