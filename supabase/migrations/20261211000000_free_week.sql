-- "First week free" offer (src/features/free-week).
-- free_week_requests: the banner claim (MC, phone, optional email). free_week_details: company
-- details sent later from the link in the offer email, matched to the claim by `ref`.
-- The offer is once per MC, enforced by the app (no offer email on a repeat), not by a constraint:
-- repeat claims are still saved. mc_number is stored as digits, so repeats are easy to find:
--   select mc_number, count(*) from public.free_week_requests group by 1 having count(*) > 1;
-- Same lockdown as the other lead tables: RLS on, no anon/authenticated policies or grants,
-- writes with the secret key (service_role). Idempotent.

create table if not exists public.free_week_requests (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  ref uuid not null,
  mc_number text not null,
  phone text not null,
  email text not null default '',
  language text not null default 'EN',
  page_path text not null default '',
  -- Optional marketing SMS consent and its evidence (TCPA / 10DLC).
  sms_consent boolean not null default false,
  sms_consent_version text,
  sms_consent_at timestamptz,
  consent_ip text,
  consent_user_agent text
);

create table if not exists public.free_week_details (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  ref uuid,
  company_name text not null,
  dot_or_mc text not null default '',
  contact_name text not null,
  phone text not null,
  email text not null default '',
  contact_method text not null default '',
  best_time text not null default '',
  trucks integer,
  notes text not null default '',
  language text not null default 'EN'
);

create index if not exists free_week_requests_mc_number_idx on public.free_week_requests (mc_number);
create index if not exists free_week_requests_ref_idx on public.free_week_requests (ref);
create index if not exists free_week_details_ref_idx on public.free_week_details (ref);

-- CHECK constraints mirror the API limits (src/features/free-week/server). Named, so reruns skip them.
do $$
declare
  c record;
begin
  for c in
    select * from (values
      ('free_week_requests', 'free_week_requests_limits',
        $c$ mc_number ~ '^[1-9][0-9]{0,7}$' and phone ~ '^\+1[2-9][0-9]{9}$' and char_length(email) <= 254 and language in ('EN', 'RU') and char_length(page_path) <= 200 $c$),
      ('free_week_details', 'free_week_details_limits',
        $c$ char_length(company_name) <= 150 and char_length(dot_or_mc) <= 20 and char_length(contact_name) <= 100 and phone ~ '^\+1[2-9][0-9]{9}$' and char_length(email) <= 254 and contact_method in ('', 'call', 'text', 'email', 'whatsapp', 'telegram') and char_length(best_time) <= 100 and (trucks is null or (trucks > 0 and trucks <= 500)) and char_length(notes) <= 2000 and language in ('EN', 'RU') $c$)
    ) as t(tbl, name, expr)
  loop
    if not exists (select 1 from pg_constraint where conname = c.name) then
      execute format('alter table public.%I add constraint %I check (%s)', c.tbl, c.name, c.expr);
    end if;
  end loop;
end $$;

-- Lock the tables: RLS on, no policies for anon/authenticated, no grants.
do $$
declare
  t text;
  p record;
begin
  foreach t in array array['free_week_requests', 'free_week_details']
  loop
    execute format('alter table public.%I enable row level security', t);
    for p in
      select policyname from pg_policies
      where schemaname = 'public' and tablename = t
        and (roles && array['anon', 'authenticated', 'public']::name[])
    loop
      execute format('drop policy %I on public.%I', p.policyname, t);
    end loop;
    execute format('revoke all on table public.%I from anon, authenticated', t);
    execute format('grant select, insert on table public.%I to service_role', t);
  end loop;
end $$;

revoke all on sequence public.free_week_requests_id_seq, public.free_week_details_id_seq from anon, authenticated;
grant usage on sequence public.free_week_requests_id_seq, public.free_week_details_id_seq to service_role;
