-- One free document of each kind per person, not per account. Only hashes of the device id and network are kept.
create table if not exists public.ai_free_claims (
  key_type text not null check (key_type in ('device','ip','email')),
  key_hash text not null,
  document_type text not null,
  user_id uuid not null,            -- no foreign key: deleting an account must not give a new free document
  created_at timestamptz not null default now(),
  primary key (key_type, key_hash, document_type, user_id)
);
alter table public.ai_free_claims enable row level security;
revoke all on public.ai_free_claims from anon, authenticated;

-- One mailbox, one spelling: name+tag@ and the dots in Gmail addresses lead to the same person.
create or replace function public.ai_email_key(p text) returns text language sql immutable set search_path = '' as $$
  select md5(case when d in ('gmail.com','googlemail.com') then replace(l,'.','') || '@gmail.com' else l || '@' || d end)
  from (select split_part(split_part(lower(p),'@',1),'+',1) as l, split_part(lower(p),'@',2) as d) x
$$;
revoke all on function public.ai_email_key(text) from public, anon, authenticated;

create or replace function public.ai_free_claim(p_type text, p_device text, p_ip text, p_record boolean default false)
returns text language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  mail text;
  mk text;
begin
  if me is null then raise exception 'Sign in is required'; end if;
  select email into mail from auth.users where id = me;
  mk := public.ai_email_key(mail);
  if p_record then
    insert into public.ai_free_claims (key_type, key_hash, document_type, user_id)
    select k, v, p_type, me from (values ('email', mk), ('device', p_device), ('ip', p_ip)) as t(k, v) where v is not null
    on conflict do nothing;
    return 'ok';
  end if;
  if split_part(lower(mail),'@',2) = any (array['mailinator.com','guerrillamail.com','guerrillamail.info','sharklasers.com','10minutemail.com','temp-mail.org','tempmail.com','tempail.com','yopmail.com','trashmail.com','getnada.com','dispostable.com','maildrop.cc','throwawaymail.com','fakeinbox.com','mintemail.com','mohmal.com','emailondeck.com','moakt.com','mail.tm']) then
    return 'disposable';
  end if;
  if exists (select 1 from public.ai_free_claims where key_type='email' and key_hash=mk and document_type=p_type and user_id<>me) then return 'email'; end if;
  if exists (select 1 from public.ai_free_claims where key_type='device' and key_hash=p_device and document_type=p_type and user_id<>me) then return 'device'; end if;
  -- An office shares one address, so up to 3 accounts per network in 30 days are allowed.
  if (select count(distinct user_id) from public.ai_free_claims where key_type='ip' and key_hash=p_ip and document_type=p_type and user_id<>me and created_at > now() - interval '30 days') >= 3 then return 'network'; end if;
  return 'ok';
end
$$;
revoke all on function public.ai_free_claim(text,text,text,boolean) from public, anon;
grant execute on function public.ai_free_claim(text,text,text,boolean) to authenticated;

-- Documents already made for free count too.
insert into public.ai_free_claims (key_type, key_hash, document_type, user_id, created_at)
select 'email', public.ai_email_key(u.email), e.details->>'document_type', u.id, e.created_at
from public.ai_document_audit_events e join auth.users u on u.id = e.actor_id
where e.event_type = 'ai_draft_generated' and e.details->>'document_type' is not null and u.email is not null
on conflict do nothing;
