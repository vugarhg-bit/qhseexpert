-- QHSEExpert AI Document Studio: additive migration for the existing QHSE platform.
-- Uses existing public.organizations, public.memberships and app_role.
-- No existing business tables are renamed, dropped, or altered.
create extension if not exists pgcrypto;

create table if not exists public.ai_projects (
 id uuid primary key default gen_random_uuid(),
 organization_id uuid not null references public.organizations(id) on delete cascade,
 name text not null check(char_length(trim(name)) between 2 and 240),
 client_name text, site_name text, country text, jurisdiction text,
 metadata jsonb not null default '{}'::jsonb,
 created_by uuid not null default auth.uid() references auth.users(id),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table if not exists public.ai_documents (
 id uuid primary key default gen_random_uuid(),
 organization_id uuid not null references public.organizations(id) on delete cascade,
 project_id uuid references public.ai_projects(id) on delete set null,
 document_type text not null check(document_type in ('risk_assessment','method_statement')),
 title text not null check(char_length(trim(title)) between 2 and 240),
 reference_code text,
 revision integer not null default 0 check(revision>=0),
 status text not null default 'intake' check(status in ('intake','needs_clarification','incomplete','draft','in_review','approved','rejected','superseded')),
 intake jsonb not null default '{}'::jsonb,
 missing_information jsonb not null default '[]'::jsonb,
 generated_content jsonb, rendered_text text,
 model_metadata jsonb not null default '{}'::jsonb,
 created_by uuid not null default auth.uid() references auth.users(id),
 reviewed_by uuid references auth.users(id), approved_by uuid references auth.users(id),
 approved_at timestamptz, created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 constraint ai_approval_requires_approver check(status<>'approved' or (approved_by is not null and approved_at is not null))
);
create table if not exists public.ai_document_versions (
 id uuid primary key default gen_random_uuid(),
 organization_id uuid not null references public.organizations(id) on delete cascade,
 document_id uuid not null references public.ai_documents(id) on delete cascade,
 revision integer not null check(revision>=0), content jsonb not null,
 created_by uuid not null default auth.uid() references auth.users(id),
 change_note text, created_at timestamptz not null default now(),
 unique(document_id,revision)
);
create table if not exists public.ai_document_audit_events (
 id uuid primary key default gen_random_uuid(),
 organization_id uuid not null references public.organizations(id) on delete cascade,
 document_id uuid references public.ai_documents(id) on delete set null,
 actor_id uuid references auth.users(id), event_type text not null,
 details jsonb not null default '{}'::jsonb, created_at timestamptz not null default now()
);

create index if not exists ai_projects_org_idx on public.ai_projects(organization_id,created_at desc);
create index if not exists ai_documents_org_updated_idx on public.ai_documents(organization_id,updated_at desc);
create index if not exists ai_documents_project_idx on public.ai_documents(project_id);
create index if not exists ai_document_versions_doc_idx on public.ai_document_versions(document_id,revision desc);
create index if not exists ai_document_audit_doc_idx on public.ai_document_audit_events(document_id,created_at desc);

alter table public.ai_projects enable row level security;
alter table public.ai_documents enable row level security;
alter table public.ai_document_versions enable row level security;
alter table public.ai_document_audit_events enable row level security;

drop policy if exists ai_projects_select on public.ai_projects;
create policy ai_projects_select on public.ai_projects for select to authenticated using(public.is_org_member(organization_id));
drop policy if exists ai_projects_insert on public.ai_projects;
create policy ai_projects_insert on public.ai_projects for insert to authenticated with check(public.has_org_role(organization_id,array['admin','specialist']::public.app_role[]) and public.org_is_writable(organization_id) and created_by=auth.uid());
drop policy if exists ai_projects_update on public.ai_projects;
create policy ai_projects_update on public.ai_projects for update to authenticated using(public.has_org_role(organization_id,array['admin','specialist']::public.app_role[]) and public.org_is_writable(organization_id)) with check(public.has_org_role(organization_id,array['admin','specialist']::public.app_role[]) and public.org_is_writable(organization_id));

drop policy if exists ai_documents_select on public.ai_documents;
create policy ai_documents_select on public.ai_documents for select to authenticated using(public.is_org_member(organization_id));
drop policy if exists ai_documents_insert on public.ai_documents;
create policy ai_documents_insert on public.ai_documents for insert to authenticated with check(public.has_org_role(organization_id,array['admin','specialist']::public.app_role[]) and public.org_is_writable(organization_id) and created_by=auth.uid() and status in('intake','needs_clarification','incomplete','draft'));
drop policy if exists ai_documents_update on public.ai_documents;
create policy ai_documents_update on public.ai_documents for update to authenticated using(public.has_org_role(organization_id,array['admin','specialist']::public.app_role[]) and public.org_is_writable(organization_id)) with check(public.has_org_role(organization_id,array['admin','specialist']::public.app_role[]) and public.org_is_writable(organization_id));

drop policy if exists ai_versions_select on public.ai_document_versions;
create policy ai_versions_select on public.ai_document_versions for select to authenticated using(public.is_org_member(organization_id));
drop policy if exists ai_versions_insert on public.ai_document_versions;
create policy ai_versions_insert on public.ai_document_versions for insert to authenticated with check(public.has_org_role(organization_id,array['admin','specialist']::public.app_role[]) and public.org_is_writable(organization_id) and created_by=auth.uid());

drop policy if exists ai_audit_select on public.ai_document_audit_events;
create policy ai_audit_select on public.ai_document_audit_events for select to authenticated using(public.is_org_member(organization_id));
drop policy if exists ai_audit_insert on public.ai_document_audit_events;
create policy ai_audit_insert on public.ai_document_audit_events for insert to authenticated with check(public.is_org_member(organization_id) and (actor_id is null or actor_id=auth.uid()));

create or replace function public.ai_touch_updated_at() returns trigger language plpgsql set search_path=public,pg_temp as $$ begin new.updated_at=now(); return new; end; $$;
drop trigger if exists ai_projects_touch_updated_at on public.ai_projects;
create trigger ai_projects_touch_updated_at before update on public.ai_projects for each row execute function public.ai_touch_updated_at();
drop trigger if exists ai_documents_touch_updated_at on public.ai_documents;
create trigger ai_documents_touch_updated_at before update on public.ai_documents for each row execute function public.ai_touch_updated_at();

create or replace function public.ai_enforce_document_approval() returns trigger language plpgsql security definer set search_path=public,pg_temp as $$
begin
 if old.status='approved' and new.status='approved' and (
  new.title is distinct from old.title or new.reference_code is distinct from old.reference_code or
  new.revision is distinct from old.revision or new.intake is distinct from old.intake or
  new.generated_content is distinct from old.generated_content or new.rendered_text is distinct from old.rendered_text or
  new.missing_information is distinct from old.missing_information
 ) then raise exception 'Approved AI documents are immutable. Reopen as draft before editing.'; end if;
 if new.status='approved' and old.status is distinct from 'approved' then
  if not public.has_org_role(new.organization_id,array['admin']::public.app_role[]) or new.approved_by is distinct from auth.uid() or new.approved_at is null
  then raise exception 'Only an organisation administrator may approve this AI document.'; end if;
 end if;
 if old.status='approved' and new.status<>'approved' then
  if not public.has_org_role(new.organization_id,array['admin']::public.app_role[]) then raise exception 'Only an administrator may reopen an approved AI document.'; end if;
  new.approved_by=null; new.approved_at=null;
 end if;
 return new;
end; $$;
drop trigger if exists ai_document_approval_guard on public.ai_documents;
create trigger ai_document_approval_guard before update on public.ai_documents for each row execute function public.ai_enforce_document_approval();

grant usage on schema public to authenticated;
grant select,insert,update on public.ai_projects,public.ai_documents to authenticated;
grant select,insert on public.ai_document_versions,public.ai_document_audit_events to authenticated;

-- Reusable organisation-scoped client templates (DOCX/PDF).
create table if not exists public.ai_document_templates (
 id uuid primary key default gen_random_uuid(),
 organization_id uuid not null references public.organizations(id) on delete cascade,
 name text not null check (char_length(trim(name)) between 2 and 180),
 original_file_name text not null check (char_length(original_file_name) between 1 and 240),
 storage_path text not null unique,
 mime_type text not null check (mime_type in ('application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/pdf')),
 file_size bigint not null check (file_size between 1 and 8388608),
 document_type text check (document_type is null or document_type in ('risk_assessment','method_statement')),
 extracted_text text not null default '',
 template_profile jsonb not null default '{}'::jsonb,
 created_by uuid not null default auth.uid() references auth.users(id),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
alter table public.ai_document_templates enable row level security;
grant select,insert,update,delete on public.ai_document_templates to authenticated;
drop policy if exists ai_templates_select on public.ai_document_templates;
create policy ai_templates_select on public.ai_document_templates for select to authenticated using (public.is_org_member(organization_id));
drop policy if exists ai_templates_insert on public.ai_document_templates;
create policy ai_templates_insert on public.ai_document_templates for insert to authenticated with check (public.has_org_role(organization_id,array['admin','specialist']::public.app_role[]) and public.org_is_writable(organization_id) and created_by=auth.uid());
drop policy if exists ai_templates_update on public.ai_document_templates;
create policy ai_templates_update on public.ai_document_templates for update to authenticated using (public.has_org_role(organization_id,array['admin','specialist']::public.app_role[]) and public.org_is_writable(organization_id)) with check (public.has_org_role(organization_id,array['admin','specialist']::public.app_role[]) and public.org_is_writable(organization_id));
drop policy if exists ai_templates_delete on public.ai_document_templates;
create policy ai_templates_delete on public.ai_document_templates for delete to authenticated using (public.has_org_role(organization_id,array['admin','specialist']::public.app_role[]) and public.org_is_writable(organization_id));
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('qhse-ai-templates','qhse-ai-templates',false,8388608,array['application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/pdf'])
on conflict (id) do update set public=false,file_size_limit=8388608,allowed_mime_types=excluded.allowed_mime_types;
drop policy if exists qhse_ai_templates_select on storage.objects;
create policy qhse_ai_templates_select on storage.objects for select to authenticated
using (bucket_id='qhse-ai-templates' and public.is_org_member(split_part(name,'/',1)::uuid));
drop policy if exists qhse_ai_templates_insert on storage.objects;
create policy qhse_ai_templates_insert on storage.objects for insert to authenticated
with check (bucket_id='qhse-ai-templates' and public.has_org_role(split_part(name,'/',1)::uuid,array['admin','specialist']::public.app_role[]) and public.org_is_writable(split_part(name,'/',1)::uuid));
drop policy if exists qhse_ai_templates_update on storage.objects;
create policy qhse_ai_templates_update on storage.objects for update to authenticated
using (bucket_id='qhse-ai-templates' and public.has_org_role(split_part(name,'/',1)::uuid,array['admin','specialist']::public.app_role[]) and public.org_is_writable(split_part(name,'/',1)::uuid))
with check (bucket_id='qhse-ai-templates' and public.has_org_role(split_part(name,'/',1)::uuid,array['admin','specialist']::public.app_role[]) and public.org_is_writable(split_part(name,'/',1)::uuid));
drop policy if exists qhse_ai_templates_delete on storage.objects;
create policy qhse_ai_templates_delete on storage.objects for delete to authenticated
using (bucket_id='qhse-ai-templates' and public.has_org_role(split_part(name,'/',1)::uuid,array['admin','specialist']::public.app_role[]) and public.org_is_writable(split_part(name,'/',1)::uuid));
grant select,insert,update,delete on public.ai_document_templates to authenticated;

-- Trigger-only function: prevent direct RPC execution by API roles.
revoke all on function public.ai_enforce_document_approval() from public, anon, authenticated;
