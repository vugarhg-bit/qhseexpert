-- Extend AI document type checks to support the Document Control Register module.
alter table public.ai_documents
  drop constraint if exists ai_documents_document_type_check;
alter table public.ai_documents
  add constraint ai_documents_document_type_check
  check (document_type = any (array['risk_assessment'::text, 'method_statement'::text, 'document_control'::text]));

alter table public.ai_document_templates
  drop constraint if exists ai_document_templates_document_type_check;
alter table public.ai_document_templates
  add constraint ai_document_templates_document_type_check
  check (document_type is null or document_type = any (array['risk_assessment'::text, 'method_statement'::text, 'document_control'::text]));
