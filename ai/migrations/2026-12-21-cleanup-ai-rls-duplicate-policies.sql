-- Remove duplicate AI policies introduced by overlapping additive migrations.
-- Each removed policy was an exact duplicate; the retained policy preserves the same access rules.
drop policy if exists ai_document_versions_select on public.ai_document_versions;
drop policy if exists ai_document_versions_insert on public.ai_document_versions;
drop policy if exists ai_document_audit_select on public.ai_document_audit_events;
drop policy if exists ai_document_audit_insert on public.ai_document_audit_events;

alter policy ai_versions_insert on public.ai_document_versions
  with check (
    public.has_org_role(organization_id, array['admin','specialist']::public.app_role[])
    and public.org_is_writable(organization_id)
    and created_by = (select auth.uid())
  );
alter policy ai_audit_insert on public.ai_document_audit_events
  with check (
    public.is_org_member(organization_id)
    and (actor_id is null or actor_id = (select auth.uid()))
  );
alter policy ai_documents_insert on public.ai_documents
  with check (
    public.has_org_role(organization_id, array['admin','specialist']::public.app_role[])
    and public.org_is_writable(organization_id)
    and created_by = (select auth.uid())
    and status = any (array['intake','needs_clarification','incomplete','draft']::text[])
  );
alter policy ai_projects_insert on public.ai_projects
  with check (
    public.has_org_role(organization_id, array['admin','specialist']::public.app_role[])
    and public.org_is_writable(organization_id)
    and created_by = (select auth.uid())
  );
alter policy ai_templates_insert on public.ai_document_templates
  with check (
    public.has_org_role(organization_id, array['admin','specialist']::public.app_role[])
    and public.org_is_writable(organization_id)
    and created_by = (select auth.uid())
  );
