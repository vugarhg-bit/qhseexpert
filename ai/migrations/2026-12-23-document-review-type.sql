-- Allow the Document Review module (Pro plans only; enforced in the API).
alter table public.ai_documents drop constraint if exists ai_documents_document_type_check;
alter table public.ai_documents add constraint ai_documents_document_type_check check (document_type = any (array['risk_assessment'::text,'method_statement'::text,'document_control'::text,'iso_audit'::text,'document_review'::text]));
