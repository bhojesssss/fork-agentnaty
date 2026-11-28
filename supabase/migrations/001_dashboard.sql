-- NATY dashboard, run once in the Supabase SQL editor on the existing project
-- (tables members, projects, contact_submissions already exist from the old site).

-- Inquiries: which stage each client is at.
alter table contact_submissions
  add column if not exists stage text not null default 'brief'
  check (stage in ('brief', 'scope', 'design', 'build', 'launch'));

-- Invoices: a light record saved each time a PDF is downloaded. The PDF itself is never stored.
create table if not exists invoices (
  id          uuid primary key default gen_random_uuid(),
  number      text not null unique,
  client      text not null default '',
  inquiry_id  text, -- contact_submissions.id, kept loose so a deleted inquiry never blocks its invoice
  total       numeric not null default 0,
  status      text not null default 'UNPAID' check (status in ('UNPAID', 'PAID')),
  issued_date date not null,
  due_date    date,
  paid_at     timestamptz,
  data        jsonb,
  created_at  timestamptz not null default now()
);
-- Only the server (service role) touches it; no public access.
alter table invoices enable row level security;

-- The new dashboard writes fewer project columns than the old one (no emoji, gradients, categories, featured).
-- Let those old columns be empty so new projects can be inserted.
do $$
declare c text;
begin
  foreach c in array array['emoji', 'gradient_from', 'gradient_to', 'categories', 'featured', 'overview', 'challenge', 'solution', 'role'] loop
    if exists (select 1 from information_schema.columns where table_name = 'projects' and column_name = c and is_nullable = 'NO') then
      execute format('alter table projects alter column %I drop not null', c);
    end if;
  end loop;
end $$;

-- Adding members from the dashboard needs an automatic id.
do $$
begin
  if (select column_default from information_schema.columns where table_name = 'members' and column_name = 'id') is null then
    create sequence if not exists members_id_seq owned by members.id;
    perform setval('members_id_seq', coalesce((select max(id) from members), 0) + 1, false);
    alter table members alter column id set default nextval('members_id_seq');
  end if;
end $$;
