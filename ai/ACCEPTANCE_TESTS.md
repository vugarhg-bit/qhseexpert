# QHSEExpert AI — acceptance test checklist

Run these checks with a real signed-in company account after the current deployment.

## 1. Built-in layouts
- Open `/ai/app/` and sign in.
- Confirm the three document tabs are visible: Risk Assessment / JSA, Method Statement, Document Control Register.
- Confirm the six visible template choices are present in each module.
- Switch between document types and confirm the correct intake form appears.

## 2. Client DOCX templates
For each document type, use a DOCX that contains a header row and at least one example/body row in the main document table.
- Upload the file and confirm that the detected table and column mapping are shown.
- Review every mapping; correct any column that was matched incorrectly.
- Generate the document and export DOCX.
- Confirm the original table header and styling remain, the example row is replaced, and one output row is produced for each generated step/register item.
- Check page breaks, table widths, headers/footers, logos, merged cells and long text in Microsoft Word.

Automatic mapping is intended for recognisable tables in the main Word document. Complex merged/irregular cells, multiple competing tables, headers/footers with separate registers and non-standard layouts may need manual template adaptation. The renderer does not promise pixel-identical reproduction of every Word document.

## 3. Document-specific checks
### Risk Assessment / JSA
- Verify every supplied work step appears as a row.
- Check hazards, persons exposed, consequences, existing controls, further controls, owners, due/hold points and verification.
- Confirm risk scores are based only on the company's supplied matrix; otherwise they remain pending.

### Method Statement
- Verify each work step has a method, responsible role, resources, prerequisites, permits/isolations, hazards/controls, hold points and verification.
- Confirm the sequence matches the actual work method and site conditions.

### Document Control Register
- Verify each supplied deliverable appears once.
- Check numbering, revision, status, originator/checker/approver, issue/review dates, distribution and transmittal fields.
- Unconfirmed values must be explicitly marked as pending/not supplied, not invented.

## 4. Company data separation and approvals
- Use two separate organisations and verify that templates and documents from one organisation are not visible in the other.
- Verify observer users cannot edit or approve.
- Verify only authorised approvers can approve; generated documents must remain DRAFT until reviewed and approved.

## 5. PDF
- Export each built-in document type to PDF.
- Check every page for clipped columns, unreadable text, blank pages and footer/page-number overlap.
- Fillable PDF templates can be populated by matching field names. Static PDF layout reconstruction and OCR for scanned PDFs are not currently supported.

## Release decision
Do not treat the workspace as production-ready until these tests pass with representative client templates and a competent QHSE reviewer accepts the generated documents.
