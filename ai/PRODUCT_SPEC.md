# QHSEExpert AI — Product and Engineering Specification

## Product promise
A user completes a structured, task-specific intake. The system checks whether the information is sufficient, asks targeted follow-up questions when it is not, and only then generates a complete, editable QHSE document. It must never silently invent site facts, equipment, controls already in place, risk scores, legal obligations, approvals, certificates, or evidence.

The output is a professional draft for competent-person review — never an automatically approved or guaranteed-compliant document.

## Initial release scope
1. Task Risk Assessment / JSA.
2. Method Statement.
3. Document Control Register with document numbering, revision, approval, status, issue/review dates, distribution and transmittal fields.
4. Shared company profile and project context.
4. Adaptive clarification workflow.
5. Editable document preview, version history and DOCX/PDF export.\n6. Six layout choices (international, oil & gas/offshore, operator/client, detailed technical, compact field, custom upload).\n7. Custom DOCX/PDF template text extraction for section order, headings and terminology guidance during generation.
6. Human review and approval workflow.

Other modules (ISO review, tender assistant, training builder and QHSE chat) remain roadmap items until the core document engine passes acceptance testing.\n\n## Document format selection\nThe workspace offers six layout presets and accepts text-based DOCX/PDF templates (maximum 8 MB; up to 30 PDF pages). Templates are stored in a private Supabase Storage bucket and linked to an organisation-owned metadata record protected by RLS. A DOCX can be used as the source file for placeholder-based export; fillable PDF AcroForm text fields can be populated when field names match supported keys. Static PDFs are parsed as reference guidance only. Scanned/image-only PDFs are not OCR-processed. Arbitrary client files without supported placeholders cannot yet be mapped automatically, and exact PDF layout reproduction is not supported.

## Risk Assessment intake — required structured data
- Document: title, reference, revision, date, prepared/reviewed/approved roles (names only when supplied).
- Organisation/project: company, client, project, site, exact work area, country/jurisdiction.
- Task: scope, purpose, step-by-step work sequence, boundaries and exclusions.
- Workforce: roles, headcount, competence, supervision, contractors and persons potentially exposed.
- Plant/materials: equipment, tools, lifting appliances/accessories, substances and relevant safety data.
- Work environment: access/egress, height/depth, weather, lighting, noise, ventilation, ground/structural conditions and nearby operations.
- Energy and interfaces: electrical/mechanical/pressure/gravity/stored energy, isolation/LOTO, permits, SIMOPS, line breaking, confined space, lifting, excavation, hot work and process hazards as applicable.
- Emergency: credible scenarios, rescue/recovery method, first aid, communications, muster and emergency resources.
- Company rules: selected risk matrix, risk acceptance criteria, client requirements, procedures and applicable source documents.

The system must distinguish required, conditional and optional fields. Conditional questions are triggered by the task and hazards (e.g. working at height triggers access, fall prevention, dropped-object and rescue questions). Do not ask irrelevant questions.

## Sufficiency and clarification
Before drafting, run a completeness check. For every material unknown:
1. Ask a concise, specific follow-up question.
2. Explain why the information affects the assessment where useful.
3. Allow “Unknown / not confirmed” only when the output can safely flag the gap.
4. Never substitute an assumed answer.

If critical information remains unknown (e.g. task sequence, energy isolation status, rescue method for a high-risk activity, actual risk matrix), block final document generation or mark the document prominently as INCOMPLETE — NOT FOR ISSUE. Provide a missing-information register.

## Risk assessment output contract
- Document control, scope, location, date, revision and supplied roles.
- Work activity broken into logical steps.
- For each step: hazard/source, exposed persons, credible consequence, existing controls (only user-confirmed), initial likelihood/severity/risk, additional controls, control hierarchy, accountable owner, verification evidence, residual likelihood/severity/risk.
- Risk scoring must use the organisation's selected matrix and rules. If no matrix is supplied, ask for one or use an explicitly labelled configurable example matrix; never imply it is the company's approved matrix.
- Controls must be specific, actionable and sequenced. Prioritise elimination, substitution, engineering, administrative controls, then PPE.
- Include permits, isolations/LOTO, SIMOPS, competence, inspection, communication, environmental controls, emergency/rescue and stop-work/change triggers when relevant.
- Include assumptions, unresolved gaps, references actually supplied/verified, review and approval fields.
- No fabricated legislation, standard clauses, client rules, signatures, approvals, risk scores or verification evidence.

## Method Statement output contract
Purpose/scope, references and drawings supplied, responsibilities, competence, resources, prerequisites, permits/isolation, worksite preparation, numbered work sequence, hold/witness points, quality/technical acceptance criteria, task-specific hazards/controls, environmental controls, emergency arrangements, reinstatement/handback, change control, records and approvals. Technical tolerances and acceptance criteria must come from supplied approved documents or be flagged as missing.

## Mandatory Western Oil & Gas HSE quality profile

Every generated document, regardless of selected visual layout or uploaded template, must apply the mandatory `international_oil_gas_western_hse_v1` content-quality profile:
- NEBOSH-style suitable-and-sufficient risk assessment: hazard/category, who may be harmed and how, existing controls, further actions, accountable role, completion timescale and review of effectiveness. NEBOSH is a qualification/assessment framework, not a technical approval body for client documents.
- ISO 45001:2018 OH&S management principles; ISO 14001 environmental management and ISO 31000 risk-management principles where relevant.
- BP's publicly described safety foundations only: Operating Management System (OMS), Safety Leadership Principles, IOGP Life-Saving Rules and IOGP Process Safety Fundamentals. Never reproduce or claim access to proprietary BP internal procedures or state that a document is officially BP-approved/compliant.
- IOGP Life-Saving Rules and Process Safety Fundamentals must be screened for task applicability; include process safety/barrier integrity, permit-to-work, isolation/LOTO, SIMOPS, competence, environmental controls, emergency/rescue arrangements and stop-work/change triggers where relevant.
- UK HSE guidance and other jurisdictional requirements may be referenced only where the work location makes them applicable and the current requirement has been verified. API, ASME, IEC, NFPA and other engineering codes must be selected only where technically relevant and supported by the project's design basis/specifications.
- Never invent legal requirements, clause numbers, risk scores, barrier performance standards, client rules, permits, rescue capabilities, technical limits or approvals. If the risk matrix or site-specific evidence is absent, mark scoring/acceptance as pending and ask for clarification.
- Each additional action must have an accountable role and due time/hold point. If a section is not applicable, record the screening rationale rather than leaving it blank.
- Every generated document remains a draft for competent-person review and operator/client approval. No claim of BP compliance, NEBOSH approval or ISO certification is permitted.

## Generation service contract
Implemented endpoint: POST /api/ai/generate
- Authenticate user and verify active organisation membership.
- Validate request against a strict document-type schema and payload size limits.
- Load only organisation-authorised context and user-selected source documents.
- Run intake sufficiency/clarification before generation.
- Use server-side model credentials only; never expose API keys in browser bundles or Git.
- Require structured model output matching a versioned JSON schema.
- Validate every required section, risk-score calculation, control owner and unresolved-gap marker server-side.
- Store prompt/model/schema versions and audit metadata; do not log secrets or unnecessary personal data.
- Return status: needs_clarification | incomplete | draft_ready | error.
- Rate-limit and meter usage by organisation; enforce quotas and abuse protection.
- Never auto-approve, issue, or represent a generated draft as certified.

## Security and data model
Use Supabase Auth and tenant-scoped organisation membership. Every customer-owned row must carry organisation_id and have row-level security. Storage buckets must be private with short-lived signed URLs. Service-role credentials remain server-side. Keep immutable audit events for generation, edits, exports and approvals.

## Release acceptance tests
- Missing critical details produce targeted questions, not a generic document.
- “Unknown” facts are not silently filled.
- Task-specific hazards change with activity and context.
- Risk scores follow the configured matrix exactly and can be independently recalculated.
- Each control has an accountable role and verification method or is flagged.
- No legal citation appears unless sourced from verified, current reference data.
- Generated document is editable and exports correctly to DOCX and PDF.
- Tenant isolation tests prove one organisation cannot read another's projects/documents.
- Approval requires a named authorised human; generation alone never changes status to approved.
- User can inspect assumptions, missing data, references and revision history.

## BP-benchmarked document forms and table-first rendering

BP is the primary public-principles benchmark for the platform's oil-and-gas HSE content and document-control discipline. Use only publicly described BP foundations (OMS principles, Safety Leadership Principles, IOGP Life-Saving Rules and Process Safety Fundamentals) as alignment references. Do not copy or imply access to proprietary BP internal forms, procedures or controlled templates, and never label generated documents as officially BP-approved or BP-compliant.

The generator must return structured task-specific data; the application renderer owns the visual document form. Risk Assessment must export as a landscape risk register table with one row per work step and columns for activity, hazard, persons exposed, consequences, verified existing controls, initial risk, additional controls/actions, action owner, due date/hold point, verification and residual risk. Supporting topics must be rendered in separate tables/sections for Life-Saving Rules screening, process safety, SIMOPS, environmental controls, stop-work triggers, assumptions, missing information, review checks and references. Method Statements must export as a sequenced method table with one structured row per work step: step, detailed method/activity, responsible role, resources, prerequisites, permits/isolation, hazards/controls, hold points and verification, plus document-control, responsibilities, resources, prerequisites, emergency, handover and close-out sections.

The default visual preset is BP-public-principles-aligned Oil & Gas / Offshore. Other client layouts remain selectable, but no visual preset may weaken the mandatory content-quality profile. Risk scoring must use the supplied project/company matrix only; otherwise show pending status and do not invent numeric scores. Exports remain draft documents requiring competent-person review and authorised approval.

## Client template engine — current implementation increment

The workspace now presents six visible template-choice cards (five built-in presets plus upload) rather than relying only on a format dropdown. Uploaded DOCX templates are inspected for Word table header rows; a supported Risk Assessment register is automatically mapped against the structured AI fields. During DOCX export, the renderer uses the client's original table as the formatting model and creates one output row per generated work step, preserving the surrounding document and table styling. Existing placeholder-based DOCX rendering remains supported. Template analysis is repeated when a saved company template is loaded, so no separate mapping record is required yet.

Current supported table mapping includes recognizable Risk Assessment registers and Method Statement work-sequence tables with a header row and at least one body/example row. The detected column-to-field assignments are shown in the workspace and can be manually adjusted before export. Complex merged/irregular cells, multiple competing registers, arbitrary non-tabular client layouts, and non-DOCX table layouts still require a future renderer enhancement. PDF AcroForm fields can be populated by matching names; static PDF layout reconstruction and scanned-PDF OCR are not implemented. The browser-side analyzer is a first implementation and requires real client-template acceptance tests before a broad compatibility claim.

## Current implementation status
The repository contains the AI landing page, authenticated workspace, structured generation API and isolated Cloudflare Worker. The workspace includes six layout presets, text extraction for DOCX/PDF, an organisation-level reusable template library, placeholder-based DOCX export, and automatic/manual column mapping for supported Risk Assessment and Method Statement DOCX tables. Method Statement generation now requires structured work-sequence row objects rather than free-text sequence strings. Document Control Register is a third supported document type with a structured deliverables register and dedicated DOCX/PDF rendering. Uploaded templates are stored in a private Supabase Storage bucket with organisation membership/role RLS; metadata is stored in public.ai_document_templates. Saved documents retain their linked template ID and intake metadata so a DOCX template can be reloaded for later exports. DOCX placeholder-based export supports generated schema keys plus intake context such as project, task, location, people, equipment, permits and risk matrix. Static PDF templates remain reference-only; scanned-PDF OCR, arbitrary-template automatic field mapping, exact reproduction of arbitrary static PDF page layout, automated OCR for scanned PDFs, arbitrary static-PDF layout reconstruction, and persistent document export artifacts are not yet implemented. The standard DOCX/PDF renderer now creates dedicated table-based Risk Assessment and Method Statement forms; full end-to-end export fidelity and client acceptance tests remain required. The additive AI schema is applied to the existing qhse-platform project; no legacy business tables were renamed or replaced. The `document_control` document type is enabled by an additive constraint migration. The latest AI Worker deployment and site syntax checks must pass on the newest commit, and full end-to-end browser tests, tenant-isolation tests, export fidelity and document-quality acceptance tests remain required before production marketing.


## Type-specific researched template library

The initial oil-and-gas benchmark catalogue is maintained in `ai/TEMPLATE_BENCHMARK_CATALOG.md`. It defines three distinct templates for each currently supported document type: Risk Assessment (oil-and-gas TRA, contractor JSA, detailed SIMOPS/process-safety assessment); Method Statement (oil-and-gas execution method, contractor field method, detailed engineering/construction/commissioning method); and Document Control (EPC/offshore MDR, contractor register, full project document-control procedure). Each template has its own section order, tables, fields and use case. The active document type must filter the template choices. A template ID must drive its own schema validation and renderer; a visual preset alone is not a document template. Public sources are benchmarks only and must not be represented as official BP/operator-controlled forms. This catalogue is a design baseline; implementation and golden-file acceptance testing of all nine template variants remain release work.
