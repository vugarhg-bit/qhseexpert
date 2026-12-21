# QHSEExpert — Public Oil & Gas Template Research Basis

Research date: 2026-12-21. Public examples inform structure only; they are not client instructions, legal advice, BP proprietary procedures or operator endorsements. Project-approved client/operator documents and applicable law take precedence.

## Risk Assessment / JSA

**OSHA — Oil and Gas Well Drilling and Servicing, Safety and Health Program**  
https://www.osha.gov/etools/oil-and-gas/general-safety/safety-and-health  
Use: task-specific hazards and controls, contractor coordination, planning, changing conditions, stop-work and reassessment. OSHA explicitly warns against generic hazard-only templates. The JSA sample worksheet demonstrates the one-step / multiple-hazards / recommended-safe-procedure relationship. Applied to the hazard-level RA register, not as a replacement visual template.

**OSHA — Oil and Gas Well Drilling and Servicing, JSA Process and Sample Worksheet**  
https://www.osha.gov/etools/oil-and-gas/jsa-process/sample-worksheet  
Use: detailed field example showing sequential job steps, step-specific potential hazards and corresponding recommended safe job procedures. The JSA process page requires hazards and controls to be assessed for each job step, with worker participation and reassessment when the job changes. This informs content depth only; QHSEExpert company form remains the default visual authority.

**Petroleum Development Oman — Dynamic / New Risk Review JSA, SP-2447 (Dec 2022)**  
https://hsedocs.pdo.com.om/HSEDSVisioFiles/SP-2447.pdf#page=72  
Use: oilfield-specific JSA content including task, hazards, consequences, controls, responsibility and recovery preparation if barriers are lost; dynamic reassessment as conditions or hazards change. Public document is used as an example, not as a mandatory PDO requirement.

**Blue Safe Online — Oil and Gas Drilling Rig Operations and Well Control Risk Assessment sample**  
https://www.bluesafeonline.com.au/samples/risk-assessment/Oil-and-Gas-Drilling-Rig-Operations-and-Well-Control-Risk-Assessment.pdf  
Use: illustrative table fields for job step, hazard, initial risk, controls, residual risk and responsible role. Do not copy example scores or controls.

## Method Statement

**Shell Eastern Petroleum HS236OP Method Statement Template (publicly indexed third-party copy)**  
https://www.scribd.com/document/452863388/HS236OP-Rev-4-Appendix-3-Method-Statement-template  
Use: operator-style document identity and approvals, activity objective/scope, preparation, tools/equipment, job steps and drawings. It is a third-party copy, not authenticated current Shell-controlled material.

**Alcumus SafeContractor — Guidance Note 11, Gas Work Method Statement, Appendix 2**  
https://www.safecontractor.com/wp-content/uploads/Guidance-Note-11-Gas-Work-Method-Statement.pdf  
Use: accountable manager/supervisor, originator, deviations, activity, access, environment, protection of others, emergency, competence, PPE, plant, materials, sequence, stage checks and final clearance. Guidance requires a clear activity-specific sequence linked to risk assessment. Applied to MS-01 operator-style, MS-02 field and MS-03 engineering/construction/commissioning formats.

## Document Control / MDR

**TC Energy — Contractor Document Control Requirements X000000-TCE-DC-PRO-0002**  
https://inte.tcenergy.com/siteassets/pdfs/vendors/tce-usgp-contractor-document-control-equirements.pdf  
Use: published operator requirements for deliverable identification, numbering, revision/status coding, submission, acknowledgement, rejection and comment handling. Do not transplant its project codes, deadlines, status codes or workflow into another project unless supplied by that client.

**Samuel Engineering — Project Document List Procedure 8008**  
https://www.samuelengineering.com/wp-content/uploads/2022/04/Project-Document-List-Procedure.pdf  
Use: project purpose/scope, document number/title, responsible person, deliverable/internal classification and approval fields.

**GASCO Ruwais project document control procedure (publicly indexed secondary-host copy)**  
https://pdfcoffee.com/project-document-control-procedure-pdf-free.html  
Use: indicative EPC structure covering EDMS, numbering/revision, MDR, issue tracking, client comments, supplier documents, correspondence, distribution and reporting. Secondary-host copy; verify all requirements with the actual client.

## Implemented template catalogue

| ID | Document | Intended structure |
|---|---|---|
| RA-01 | Risk Assessment | Detailed oil & gas task risk register |
| RA-02 | Risk Assessment/JSA | Contractor field JSA |
| RA-03 | Risk Assessment | SIMOPS and process-safety assessment |
| MS-01 | Method Statement | Oil & gas execution method |
| MS-02 | Method Statement | Compact contractor field method |
| MS-03 | Method Statement | Engineering/construction/commissioning method |
| DC-01 | Document Control | EPC/offshore Master Document Register |
| DC-02 | Document Control | Contractor controlled-document register |
| DC-03 | Document Control | Document Control Procedure plus MDR |

## Generation safeguards

### Risk Assessment content-depth update

The live Risk Assessment response now carries two linked levels: (1) the ordered work-step sequence and (2) a hazard-level scenario register. The generator is instructed to create separate rows for distinct credible hazard scenarios within each work step, describing hazard category/source, exposure mechanism, persons exposed, consequences, verified existing controls, additional controls, owner, due/hold point, verification and residual-risk status. The validator checks that each supplied work step is represented and that scenario fields are populated. Exporters render one row per hazard scenario. This improves analytical granularity; it does not certify that every hazard is captured, and all site-specific controls still require competent-person verification.

### Form fidelity rule

The company/customer template is the visual master: preserve its document identity, section order, table geometry, labels, columns, typography, headers/footers and approval blocks. Public examples and internal procedures inform content only; they must not replace the company form. DOCX source templates are the preferred route for high-fidelity population. Static PDFs are not pixel-perfectly reconstructed by the current generic PDF renderer; until a matching editable source or fillable PDF is available, do not claim exact visual reproduction.

1. Selected template ID controls section emphasis and structure; active document family controls schema.
2. A Method Statement must not be rendered as a Risk Assessment; a register must not inherit operational risk-assessment boilerplate.
3. Uploaded client templates and verified project/operator requirements take precedence.
4. Never fabricate scores, legal references, numbering, revision codes, owners, approvals, dates, permits, existing controls, technical limits or rescue arrangements.
5. Each new document family requires its own source-backed schema, intake fields, validation rules and renderer. Do not add a generic catch-all template.
6. All outputs remain drafts for competent-person review and authorised approval.

## Next families to research before adding to the live selector

Permit to Work and certificate registers; lifting plans; confined-space entry packs; hot-work packs; isolation/LOTO certificates; inspection and test plans; inspection checklists; emergency response plans; environmental aspect/impact registers; audit plans/reports; incident investigation reports; training matrices; competency assessments; contractor bridging documents; ISO procedures/forms; tender HSE plans.


## QHSEExpert internal document library — primary company baseline

The live QHSEExpert catalogue contains **265 public document entries** (128 HSE, 95 QMS and 42 QAQC) in `documents/index.html`. The repository also contains sample PDF assets under `samples/` and standard-specific kits under `kits/`. A full path/title inventory and initial type mapping are maintained in `ai/QHSEEXPERT_INTERNAL_LIBRARY.md`.

These internal materials are now passed to the generation prompt as additional, type-specific sources:

### Risk Assessment / JSA
- HSE-P-02 — Hazard Identification and Risk Assessment Procedure: primary internal method for hazard identification, assessment and control selection.
- HSE-REG-01 — Hazard Register: internal register structure and traceability.
- HSE-P-03 — Safe System of Work Procedure: planning and operational control interface.
- HSE-ST-01 — Life Saving Rules Standard: applicability screening.
- HSE-HCL-14-01 — Workplace HSE Inspection Checklist: field verification prompts.

### Method Statement
- HSE-P-03 — Safe System of Work Procedure: primary internal safe execution baseline.
- HSE-P-02 — Hazard Identification and Risk Assessment Procedure: linked RA reference; keep the two deliverables distinct.
- QAQC-WI-09 — Welding Work Instruction and QAQC-WI-10 — Coating Work Instruction: activity-specific sequence/quality references only when the task is welding/coating.
- QAQC-ITP-01 — Inspection and Test Plan: linked quality hold/witness/verification reference where applicable.
- HSE-ERP-01 — Emergency Response Plan: emergency-planning topic reference; actual site response details must be confirmed.

### Document Control / MDR
- QMS-QP-01 — Control of Documented Information: documented-information lifecycle and control baseline.
- QMS-F-01-01 — Register of QMS Documents: internal controlled-document register reference.
- QMS-F-02-01 — Register of Records and Retention: retention/disposition reference; do not invent periods.
- QMS-REG-01 — Register of Forms and Records: classification and traceability.
- QMS-F-01 — Document Change Request: change-control input.

### Use restrictions
- These are QHSEExpert internal genericised materials, not BP, Shell or any operator's controlled templates.
- Use the relevant source for structure, terminology and workflow, while actual client requirements, approved project documents and applicable law take precedence.
- Do not use an unrelated library item to populate a document. For example, welding work instructions may inform a welding Method Statement only; they are not a generic Method Statement.
- The three live generator families remain Risk Assessment, Method Statement and Document Control. ERP, ITP, lifting and other library types require dedicated intake schemas, validators, document contracts and renderers before they can be exposed as generation choices.
