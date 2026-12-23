-- AI Studio plans: free (1 document), standard (free model, 20/month), pro (Claude, 30/month).
create table if not exists public.ai_org_plans (
  organization_id uuid primary key references public.organizations(id) on delete cascade,
  plan text not null default 'free' check (plan in ('free','standard','pro')),
  extra_documents integer not null default 0 check (extra_documents >= 0),
  external_subscription_id text,
  updated_at timestamptz not null default now()
);
alter table public.ai_org_plans enable row level security;
drop policy if exists ai_org_plans_member_select on public.ai_org_plans;
create policy ai_org_plans_member_select on public.ai_org_plans for select to authenticated
  using (exists (select 1 from public.memberships m where m.organization_id = ai_org_plans.organization_id and m.user_id = (select auth.uid())));
-- No insert/update/delete policies: plans are changed only by the platform owner (service role / SQL) or the payment webhook.

grant select on public.ai_org_plans to authenticated;
revoke insert, update, delete on public.ai_org_plans from authenticated, anon;
