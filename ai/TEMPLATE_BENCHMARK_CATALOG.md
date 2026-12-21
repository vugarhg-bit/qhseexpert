# QHSEExpert — Type-Specific Oil & Gas Document Template Benchmark

## Purpose and use

This catalogue defines the first reference library for the three document types currently supported by QHSEExpert AI. It is a content-and-layout specification, not a collection of copied corporate forms. Publicly available materials are used as benchmarks; proprietary or controlled BP, Shell, QatarEnergy, ADNOC, operator or contractor templates must not be represented as ours or reproduced wholesale.

The generator must select a template **within the active document type**. A Risk Assessment template can never be offered for a Method Statement or a Document Control Register. Each template has its own section order, tables, field labels, validation rules and export layout. The AI returns type-specific structured data; the renderer owns the final DOCX/PDF layout.

## Public reference sources reviewed

1. BP Australia, Control of Work public resource page — links to task risk assessment form, lifting operations, hot work, traffic management and IOGP Life-Saving Rules: https://www.bp.com/en_au/australia/home/who-we-are/control-of-work.html
2. BP, BTC ESIA Georgia appendices — publicly accessible BP HSE management-system guidance and HSE expectations (historical reference, not a current controlled BP procedure): https://www.bp.com/content/dam/bp/country-sites/en_az/azerbaijan/home/pdfs/esias/btc/btc-esia-georgia-appendices.pdf
3. SafeContractor, Gas Work Method Statement guidance — completed example and blank form; emphasizes step-by-step method, responsible person, environment, protection of others, emergency arrangements, competence, equipment, PPE, hazards/precautions and stage checks: https://www.safecontractor.com/wp-content/uploads/Guidance-Note-11-Gas-Work-Method-Statement.pdf
4. OfReg investigation report appendix — scanned Method Statement associated with a permit to work; shows job location/scope, equipment, barriers/isolation checklist and sequential method-of-work structure: https://www.ofreg.ky/viewPDF/documents/fuel-publications/SOLInvestigationReport-OfRegMarch2018_1522997859.pdf
5. Qatar Petroleum, Guidelines for Managing HSE in Contracts — public contract HSE plan template and assessment/contractor interface workflow: https://www.mesaieedport.qp.qa/irj/go/km/docs/documents/Qatar%20Petroleum/PMIS/Mesaieed/Downloads/Mesaieed%20HSSE/QP%20Guidelines%20for%20Managing%20HSE%20in%20Contracts.pdf
6. GASCO Ruwais Trains 1&2 Project Document Control Procedure — publicly indexed project-specific example covering EDMS, numbering/revision, MDR, issue tracking, client comments, supplier documents, correspondence and distribution: https://pdfcoffee.com/project-document-control-procedure-pdf-free.html
7. Dayang Enterprise / JX Nippon Oil & Gas Exploration Master Document Register — publicly indexed offshore project register example with document number, revision, title, originator, review/approval status, target/actual issue dates and transmittal tracking: https://www.scribd.com/document/461358203/DESB-NOE-MDR-OO1-Rev-A-Master-Document-Register

These references differ in date, jurisdiction, owner and document purpose. They are structural examples, not proof of current legal or operator requirements. Before production use, source documents and applicable editions must be checked.

---

# A. Risk Assessment / Task Risk Assessment / JSA

## Template RA-01 — Oil & Gas Task Risk Assessment Register
**Benchmark:** BP public Control of Work / Task Risk Assessment resources, supplemented by BP's publicly described HSE management principles.

**Use when:** task-level assessment for routine or non-routine oil-and-gas work, including offshore/onshore maintenance, construction, lifting, hot work and process-area tasks.

**Document order**
1. Cover and document control: company/client, project, facility/area, task, document number, revision, status, date, prepared/checked/approved roles.
2. Purpose, scope, boundaries, exclusions and work description.
3. Work team and persons potentially affected.
4. Required permits, certificates, isolations and supporting documents.
5. Task risk assessment register — one row per actual work step.
6. Critical control / barrier verification and IOGP Life-Saving Rules screening (applicable/not applicable with rationale).
7. Process safety and SIMOPS interfaces.
8. Environmental aspects and controls.
9. Emergency, rescue and stop-work triggers.
10. Assumptions, missing information, review/acceptance and signatures.

**Primary register columns**
- Step / activity
- Hazard / energy source
- Persons exposed
- Potential consequence
- Confirmed existing controls
- Initial likelihood / severity / risk (only using the supplied approved matrix)
- Additional controls, ordered by hierarchy of controls
- Control owner
- Due date / hold point
- Verification / evidence
- Residual likelihood / severity / risk
- Action status / remarks

**Mandatory behavior:** one row for every supplied work step; distinguish existing controls from additional actions; no invented risk scores, owners, site conditions or approvals. If the company matrix is absent, show risk rating as pending rather than using a fabricated matrix.

## Template RA-02 — International Construction / Contractor JSA
**Benchmark:** suitable-and-sufficient risk assessment logic and SafeContractor's practical activity-based approach.

**Use when:** contractor workpacks, construction, maintenance and field activities where supervisors need a concise job-step analysis.

**Document order**
1. Job identification and document control.
2. Job scope, location, work party and supervision.
3. Tools, plant, materials and PPE.
4. Permit and pre-job conditions.
5. JSA table by job step.
6. Emergency and communication arrangements.
7. Toolbox talk / workforce acknowledgement.
8. Review, change control and approval.

**Primary table columns**
- Job step
- Hazard
- Who may be harmed
- Consequence
- Existing precautions
- Further precautions / action
- Responsible person
- Risk before / after (approved matrix only)
- Confirmation / sign-off

**Mandatory behavior:** concise but task-specific. Do not copy the oil-and-gas critical-barrier sections into unrelated low-risk work unless screening identifies relevance. For high-risk work, expand to RA-01 depth.

## Template RA-03 — Detailed Technical / SIMOPS & Process Safety Assessment
**Benchmark:** BP public HSE/Control of Work principles, IOGP Life-Saving Rules and Process Safety Fundamentals; Qatar Petroleum contract HSE assessment workflow.

**Use when:** simultaneous operations, process plant intervention, line breaking, isolation, confined space, lifting over live plant, hot work in hazardous areas, shutdown/turnaround or high-consequence activities.

**Document order**
1. Document control, purpose, scope and battery limits.
2. Work description, phases and interfaces.
3. Hazard identification by work phase and energy source.
4. Risk register with critical controls and barrier ownership.
5. PTW, isolation boundary, LOTO and zero-energy verification.
6. SIMOPS matrix / area authority coordination.
7. Process safety barrier status and impairment controls.
8. Lifting / dropped-object / confined-space / hot-work appendices as applicable.
9. Environmental aspects, spill prevention and waste.
10. Emergency scenarios, rescue resources and escalation.
11. Hold points, field verification, change/revalidation triggers.
12. Residual risks, approvals and supporting references.

**Additional tables**
- SIMOPS interface: activity A, activity B, interaction, conflict, mitigation, area authority, timing/sequence.
- Critical controls: hazard, critical control, performance/verification method, owner, evidence, status.
- Isolation register: equipment, energy source, isolation point/reference, lock/tag, test/verification, authorised roles — only from supplied isolation data.

---

# B. Method Statement / Safe Work Method Statement

## Template MS-01 — Oil & Gas Execution Method Statement
**Benchmark:** SafeContractor completed/blank gas-work Method Statement and BP public Control of Work topics.

**Use when:** detailed work execution plan for oil-and-gas construction, maintenance or facility work.

**Document order**
1. Cover, document number, revision, issue purpose and approval matrix.
2. Purpose, scope, location, battery limits and exclusions.
3. References, drawings, specifications and linked Risk Assessment/JSA.
4. Roles, responsibilities, competence and supervision.
5. Personnel, plant, tools, materials and inspection/certification status.
6. Prerequisites, site preparation and access.
7. PTW, isolations, gas testing and certificates.
8. Numbered work sequence — one structured row per operation step.
9. Quality inspection / ITP / acceptance criteria and hold/witness points.
10. HSE controls, SIMOPS, process safety and environmental controls.
11. Emergency and rescue arrangements.
12. Reinstatement, testing, handback, housekeeping and close-out records.
13. Change control, briefing/acknowledgement and approvals.

**Work-sequence table columns**
- Step number
- Detailed method / how the work is executed
- Responsible role
- Personnel / resources
- Preconditions / prerequisites
- Permit / isolation / gas-test requirements
- Task hazards and controls
- Quality checks / acceptance criteria
- Hold / witness point
- Verification / record

**Mandatory behavior:** the method is an executable sequence, not a hazard list or a generic safety essay. Technical tolerances, torque values, pressure limits, welding parameters and acceptance criteria must come from approved project documents; otherwise flag them as missing.

## Template MS-02 — Contractor Field Method Statement
**Benchmark:** SafeContractor practical format and OfReg PTW-linked scanned method statement.

**Use when:** short field execution plan attached to a permit or daily work pack.

**Document order**
1. Job / permit / location / supervisor.
2. Work description and boundaries.
3. Team, competence, tools and equipment.
4. Permit conditions, barriers and isolations checklist.
5. Sequential method of work.
6. Step hazards and controls.
7. Emergency response and communication.
8. Pre-start / stage / completion checks.
9. Briefing acknowledgement and authorisation.

**Primary table columns**
- Sequence
- Action / method
- Responsible person
- Hazard
- Control / precaution
- Permit / barrier check
- Check / hold point

**Mandatory behavior:** compact field-ready language, numbered actions, explicit permit attachment/reference and clear stop/hold conditions. Do not omit prerequisites or emergency details merely to keep the document short.

## Template MS-03 — Detailed Engineering / Construction / Commissioning Method Statement
**Benchmark:** public Majnoon ME&I project method-statement examples and oilfield workpack conventions, combined with the SafeContractor section logic.

**Use when:** piping, mechanical, E&I, welding, coating, testing, pre-commissioning and commissioning work.

**Document order**
1. Document control, revision history, holds and references.
2. Purpose, scope, limits and applicable drawings.
3. Responsibilities and organisation chart / RACI.
4. Personnel competence and workforce.
5. Materials, tools, plant and calibration/certification.
6. Material receiving, preservation and traceability where applicable.
7. Worksite preparation, permits, isolation and access.
8. Detailed method by work phase.
9. Inspection and Test Plan (ITP), checks, acceptance criteria, hold/witness points.
10. HSE risk controls, SIMOPS and process safety.
11. Environmental and waste controls.
12. Testing, reinstatement, commissioning interface and handover.
13. Records, quality dossier, punch items and close-out.
14. Emergency, change control and approvals.

**Additional tables**
- Resources/equipment register
- Inspection and test schedule
- Hold/witness point register
- Material / consumable traceability
- Test pack / handover record

**Mandatory behavior:** only include discipline-specific technical steps when supported by supplied drawings, specifications, approved procedures and vendor data. Never manufacture a technical procedure.

---

# C. Document Control Register / Master Document Register

## Template DC-01 — EPC / Offshore Master Document Register (MDR)
**Benchmark:** Dayang/JX Nippon offshore project MDR and GASCO project document control procedure.

**Use when:** engineering, procurement, fabrication, construction, offshore execution and commissioning projects.

**Document order**
1. Project header and register metadata.
2. Document numbering and discipline/category coding rules.
3. Revision/status code definitions.
4. Originator / checker / approver matrix.
5. Master Document Register.
6. Planned vs actual issue and review tracking.
7. Client review / comment / approval status.
8. Transmittal and distribution log.
9. Overdue / forecast / progress summary.
10. Holds, assumptions and action log.

**Primary MDR columns**
- Item / discipline / category
- Document number
- Revision
- Document title
- Document type
- Originator
- Checker
- Approver
- Issue purpose / status
- Planned submission date
- Actual submission date
- Client received date / review return date
- Transmittal number
- Next action / responsible party
- Forecast / actual progress
- Remarks / hold

**Mandatory behavior:** retain client-defined codes and workflow. Do not invent document numbers, dates, revision codes, transmittal references, approval status or progress percentages.

## Template DC-02 — Contractor Document Register
**Benchmark:** ISO 9001 documented-information control principles and project register conventions.

**Use when:** small/medium contractor projects, HSE/QA deliverables, tender documentation and controlled company records.

**Document order**
1. Register identification and scope.
2. Document categories and owners.
3. Numbering / naming convention.
4. Revision and approval rules.
5. Controlled document list.
6. Distribution / access / retention controls.
7. Review and overdue actions.

**Primary table columns**
- Document ID / number
- Title
- Category / discipline
- Owner / originator
- Revision
- Status
- Prepared / checked / approved by
- Effective date
- Next review date
- Controlled location / link
- Distribution / access group
- Retention / disposition
- Comments

**Mandatory behavior:** distinguish a Master Document Register for project deliverables from a company controlled-document register. Do not combine unrelated workflows into one generic table.

## Template DC-03 — Project Document Control Procedure + MDR
**Benchmark:** GASCO Ruwais project document control procedure.

**Use when:** a full project document-control procedure is required, not just a spreadsheet/register.

**Procedure sections**
1. Purpose, scope, definitions and responsibilities.
2. EDMS / common data environment and access roles.
3. Document numbering and metadata.
4. Document preparation, checking and approval.
5. Revision, superseded copies and change history.
6. Issue purposes and status codes (client-defined).
7. MDR maintenance and reporting.
8. Internal / client / supplier document review.
9. Comments resolution and response tracking.
10. Transmittal, distribution and receipt acknowledgement.
11. Correspondence and records retention.
12. Archiving, retrieval and final handover.
13. Forms and appendices: MDR, transmittal, review/comment sheet, distribution matrix.

**Mandatory behavior:** this is a controlled procedure with narrative responsibilities and process steps plus supporting registers. It is not interchangeable with DC-01 or DC-02. Client EDMS rules and project procedures take precedence.

---

## Selection and generation rules

1. The user first chooses a document type. Only that type's template IDs are displayed.
2. The user chooses one of three named templates for that type, or uploads a client template.
3. The selected template ID determines the required section order, field labels, table columns, validation rules and DOCX/PDF renderer.
4. The visual style may be changed independently (company branding, colours, header/footer, page size), but changing visual style must not change the document's technical content contract.
5. The AI must return the complete type-specific structured schema. The renderer must not improvise or silently omit required sections.
6. If a selected template requires data not supplied, the intake asks a targeted question or clearly marks the field pending. It must never fabricate values to make the form look complete.
7. A template cannot be selected across incompatible document types. Example: an RA template cannot generate a Method Statement or MDR.
8. For uploaded client templates, the system should map headings and table columns to the active document type, show the mapping for user confirmation, and preserve the source layout where technically supported.
9. Each output carries source-basis metadata and a draft/review status. No generated document is automatically approved.
10. Every template must pass a separate golden-file acceptance test using representative DOCX and PDF examples before being labelled production-ready.

## Implementation note

Current release supports three document types only: Risk Assessment/JSA, Method Statement and Document Control Register. This catalogue defines the target template library for those three. Future document types (e.g. lifting plan, confined-space plan, isolation certificate, inspection/test plan, emergency response plan, audit report, HSE plan) must each receive their own independently researched template family and schema before appearing as selectable document types.
