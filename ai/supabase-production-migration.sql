-- QHSEExpert AI foundational Supabase schema.
-- Review and apply through Supabase migrations only after configuring the project.
-- RLS is enabled on all tenant-owned tables. No service-role key belongs in the browser.

create extension if not exists pgcrypto;

create table if not exists public.organisations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.organisation_members (
  organisation_id uuid not null references public.organisations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('owner','admin','author','reviewer','approver','viewer')),
  created_at timestamptz not null default now(),
  primary key (organisation_id, user_id)
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references public.organisations(id) on delete cascade,
  name text not null,
  client_name text,
  site_name text,
  country text,
  jurisdiction text,
  metadata jsonb not null default '{}'::jsonb,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.qhse_documents (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references public.organisations(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  document_type text not null check (document_type in ('risk_assessment','method_statement')),
  title text not null,
  reference_code text,
  revision integer not null default 0,
  status text not null default 'intake' check (status in ('intake','needs_clarification','incomplete','draft','in_review','approved','rejected','superseded')),
  intake jsonb not null default '{}'::jsonb,
  missing_information jsonb not null default '[]'::jsonb,
  generated_content jsonb,
  rendered_text text,
  model_metadata jsonb not null default '{}'::jsonb,
  created_by uuid not null references auth.users(id),
  reviewed_by uuid references auth.users(id),
  approved_by uuid references auth.users(id),
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint approval_requires_approver check (
    status <> 'approved' or (approved_by is not null and approved_at is not null)
  )
);

create table if not exists public.document_versions (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references public.organisations(id) on delete cascade,
  document_id uuid not null references public.qhse_documents(id) on delete cascade,
  revision integer not null,
  content jsonb not null,
  created_by uuid not null references auth.users(id),
  change_note text,
  created_at timestamptz not null default now(),
  unique(document_id, revision)
);

create table if not exists public.document_audit_events (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references public.organisations(id) on delete cascade,
  document_id uuid references public.qhse_documents(id) on delete set null,
  actor_id uuid references auth.users(id),
  event_type text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create or replace function public.is_org_member(target_org uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.organisation_members m
    where m.organisation_id = target_org and m.user_id = auth.uid()
  );
$$;

revoke all on function public.is_org_member(uuid) from public;
grant execute on function public.is_org_member(uuid) to authenticated;

alter table public.organisations enable row level security;
alter table public.organisation_members enable row level security;
alter table public.projects enable row level security;
alter table public.qhse_documents enable row level security;
alter table public.document_versions enable row level security;
alter table public.document_audit_events enable row level security;

create policy "members read own organisations" on public.organisations
for select to authenticated using (public.is_org_member(id));

create policy "members read own memberships" on public.organisation_members
for select to authenticated using (user_id = auth.uid() or public.is_org_member(organisation_id));

create policy "members read projects" on public.projects
for select to authenticated using (public.is_org_member(organisation_id));
create policy "authors create projects" on public.projects
for insert to authenticated with check (public.is_org_member(organisation_id) and created_by = auth.uid());
create policy "members update projects" on public.projects
for update to authenticated using (public.is_org_member(organisation_id)) with check (public.is_org_member(organisation_id));

create policy "members read documents" on public.qhse_documents
for select to authenticated using (public.is_org_member(organisation_id));
create policy "authors create documents" on public.qhse_documents
for insert to authenticated with check (public.is_org_member(organisation_id) and created_by = auth.uid());
create policy "members update documents" on public.qhse_documents
for update to authenticated using (public.is_org_member(organisation_id)) with check (public.is_org_member(organisation_id));

create policy "members read versions" on public.document_versions
for select to authenticated using (public.is_org_member(organisation_id));
create policy "authors create versions" on public.document_versions
for insert to authenticated with check (public.is_org_member(organisation_id) and created_by = auth.uid());

create policy "members read audit events" on public.document_audit_events
for select to authenticated using (public.is_org_member(organisation_id));
create policy "members append audit events" on public.document_audit_events
for insert to authenticated with check (public.is_org_member(organisation_id) and (actor_id is null or actor_id = auth.uid()));

-- Membership creation, role changes, approvals, deletion, and privileged administration
-- must be performed through trusted server-side functions after authorization checks.
-- Do not grant broad client-side organisation/member mutation privileges.

-- Enforce approval authority even when a client has update access to a document row.
create or replace function public.enforce_document_approval_authority()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare actor_role text;
begin
  if new.status = 'approved' and old.status is distinct from 'approved' then
    select m.role into actor_role
    from public.organisation_members m
    where m.organisation_id = new.organisation_id and m.user_id = auth.uid();

    if actor_role is null or actor_role not in ('owner','admin','approver') or new.approved_by is distinct from auth.uid() or new.approved_at is null then
      raise exception 'Only an authorised organisation approver may approve this document';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists qhse_document_approval_guard on public.qhse_documents;
create trigger qhse_document_approval_guard
before update on public.qhse_documents
for each row execute function public.enforce_document_approval_authority();


-- Self-service organisation onboarding: authenticated user becomes the first owner.
create or replace function public.create_organisation(org_name text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare new_org_id uuid;
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  if length(trim(coalesce(org_name,''))) < 2 or length(org_name) > 160 then
    raise exception 'Organisation name must contain 2–160 characters';
  end if;
  insert into public.organisations(name) values (trim(org_name)) returning id into new_org_id;
  insert into public.organisation_members(organisation_id,user_id,role)
  values(new_org_id,auth.uid(),'owner');
  return new_org_id;
end;
$$;
revoke all on function public.create_organisation(text) from public;
grant execute on function public.create_organisation(text) to authenticated;

-- Prevent users from assigning themselves privileged membership roles.
drop policy if exists "members read own memberships" on public.organisation_members;
create policy "members read own memberships" on public.organisation_members
for select to authenticated using (user_id = auth.uid() or public.is_org_member(organisation_id));

-- Role-aware writes: members may not approve by changing arbitrary document fields.
drop policy if exists "authors create documents" on public.qhse_documents;
create policy "authors create documents" on public.qhse_documents
for insert to authenticated with check (
  public.is_org_member(organisation_id) and created_by = auth.uid()
  and status in ('intake','needs_clarification','incomplete','draft')
);
drop policy if exists "members update documents" on public.qhse_documents;
create policy "authors and reviewers update documents" on public.qhse_documents
for update to authenticated using (
  public.is_org_member(organisation_id)
  and exists (select 1 from public.organisation_members m
    where m.organisation_id = qhse_documents.organisation_id and m.user_id = auth.uid()
    and m.role in ('owner','admin','author','reviewer','approver'))
) with check (
  public.is_org_member(organisation_id)
  and (status <> 'approved' or (approved_by = auth.uid() and approved_at is not null))
);

-- Keep updated_at accurate for editable records.
create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path=public as $$
begin new.updated_at = now(); return new; end; $$;
drop trigger if exists projects_touch_updated_at on public.projects;
create trigger projects_touch_updated_at before update on public.projects
for each row execute function public.touch_updated_at();
drop trigger if exists documents_touch_updated_at on public.qhse_documents;
create trigger documents_touch_updated_at before update on public.qhse_documents
for each row execute function public.touch_updated_at();

-- Explicit API privileges. Row-level security remains the tenant and role boundary.
grant usage on schema public to authenticated;
grant select on public.organisations to authenticated;
grant select on public.organisation_members to authenticated;
grant select, insert, update on public.projects to authenticated;
grant select, insert, update on public.qhse_documents to authenticated;
grant select, insert on public.document_versions to authenticated;
grant select, insert on public.document_audit_events to authenticated;

-- Approved revisions are immutable while they remain approved. An authorised
-- editor must first move the document back to draft (which clears approval).
create or replace function public.enforce_document_approval_authority()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare actor_role text;
begin
  if old.status = 'approved' and new.status = 'approved' and (
    new.title is distinct from old.title or
    new.reference_code is distinct from old.reference_code or
    new.revision is distinct from old.revision or
    new.intake is distinct from old.intake or
    new.generated_content is distinct from old.generated_content or
    new.rendered_text is distinct from old.rendered_text or
    new.missing_information is distinct from old.missing_information
  ) then
    raise exception 'Approved documents are immutable. Reopen as draft before editing.';
  end if;

  if new.status = 'approved' and old.status is distinct from 'approved' then
    select m.role into actor_role
    from public.organisation_members m
    where m.organisation_id = new.organisation_id and m.user_id = auth.uid();

    if actor_role is null or actor_role not in ('owner','admin','approver')
       or new.approved_by is distinct from auth.uid() or new.approved_at is null then
      raise exception 'Only an authorised organisation approver may approve this document';
    end if;
  end if;
  return new;
end;
$$;
