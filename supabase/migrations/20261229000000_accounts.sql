-- ขั้นที่ 4: บัญชี โปรไฟล์ ช่องทางติดต่อ ความยินยอม และคำขอลบบัญชี

create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

-- โดเมนอีเมลที่สมัครได้ (เพิ่มแถวได้ถ้ามีโดเมนอื่นของ มธ.)
create table private.allowed_email_domains (domain text primary key check (domain = lower(domain)));
insert into private.allowed_email_domains values ('dome.tu.ac.th');

create table private.admins (user_id uuid primary key references auth.users on delete cascade);

create function private.consent_version() returns text language sql immutable
as $$ select '2026-12' $$;

create function private.email_allowed(email text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from private.allowed_email_domains d
    where d.domain = lower(split_part(email, '@', 2))
  )
$$;

-- นักศึกษาที่ยืนยันอีเมลแล้วเท่านั้น ใช้ในทุก policy
create function private.is_student() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from auth.users u
    where u.id = (select auth.uid())
      and u.email_confirmed_at is not null
      and private.email_allowed(u.email)
  )
$$;

create function private.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select private.is_student()
     and exists (select 1 from private.admins a where a.user_id = (select auth.uid()))
$$;

revoke execute on all functions in schema private from public, anon;
grant execute on function private.is_student(), private.is_admin() to authenticated;

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 80),
  faculty text not null default '' check (char_length(faculty) <= 100),
  bio text not null default '' check (char_length(bio) <= 1000),
  skills text[] not null default '{}' check (cardinality(skills) <= 20 and char_length(array_to_string(skills, ',')) <= 600),
  portfolio_url text not null default '' check (portfolio_url = '' or (portfolio_url ~* '^https?://[^[:space:]]+$' and char_length(portfolio_url) <= 500)),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.contacts (
  user_id uuid primary key references public.profiles on delete cascade,
  line_id text not null default '' check (char_length(line_id) <= 80),
  phone text not null default '' check (char_length(phone) <= 30),
  other text not null default '' check (char_length(other) <= 200)
);

create table public.consents (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users on delete cascade,
  version text not null,
  accepted_at timestamptz not null default now()
);

create table public.deletion_requests (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  reason text not null default '' check (char_length(reason) <= 500),
  status text not null default 'pending' check (status in ('pending', 'done', 'cancelled')),
  created_at timestamptz not null default now()
);
create unique index one_pending_deletion on public.deletion_requests (user_id) where status = 'pending';

-- ตรวจที่ฐานข้อมูล จึงกันได้แม้เรียก API ของ Supabase ตรงๆ
create function private.check_signup() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.email is null or not private.email_allowed(new.email) then
    raise exception 'email_domain_not_allowed';
  end if;
  -- ตอนขอเปลี่ยนอีเมล ค่าใหม่จะพักอยู่ใน email_change จนกว่าจะยืนยัน
  if coalesce(new.email_change, '') <> '' and not private.email_allowed(new.email_change) then
    raise exception 'email_domain_not_allowed';
  end if;
  if tg_op = 'INSERT' and coalesce(new.raw_user_meta_data ->> 'consent_version', '') <> private.consent_version() then
    raise exception 'consent_required';
  end if;
  return new;
end $$;

create trigger check_signup before insert or update of email, email_change on auth.users
for each row execute function private.check_signup();

create function private.create_account_rows() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, left(coalesce(nullif(btrim(new.raw_user_meta_data ->> 'display_name'), ''), split_part(new.email, '@', 1)), 80));
  insert into public.contacts (user_id) values (new.id);
  insert into public.consents (user_id, version) values (new.id, private.consent_version());
  return new;
end $$;

create trigger create_account_rows after insert on auth.users
for each row execute function private.create_account_rows();

create function private.touch_updated_at() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end $$;
create trigger touch_profiles before update on public.profiles
for each row execute function private.touch_updated_at();

alter table public.profiles enable row level security;
alter table public.contacts enable row level security;
alter table public.consents enable row level security;
alter table public.deletion_requests enable row level security;
alter table private.admins enable row level security;
alter table private.allowed_email_domains enable row level security;

-- ให้สิทธิ์เท่าที่ใช้ แก้ได้เฉพาะคอลัมน์ที่กำหนด
revoke all on public.profiles, public.contacts, public.consents, public.deletion_requests from anon, authenticated;
grant select on public.profiles, public.contacts, public.consents, public.deletion_requests to authenticated;
grant update (display_name, faculty, bio, skills, portfolio_url) on public.profiles to authenticated;
grant update (line_id, phone, other) on public.contacts to authenticated;
grant insert (reason) on public.deletion_requests to authenticated;
grant update (status) on public.deletion_requests to authenticated;
grant all on public.profiles, public.contacts, public.consents, public.deletion_requests to service_role;

create policy "students read profiles" on public.profiles for select to authenticated
using ((select private.is_student()));
create policy "owner updates profile" on public.profiles for update to authenticated
using (id = (select auth.uid()) and (select private.is_student()))
with check (id = (select auth.uid()));

-- ตอนนี้เห็นได้เฉพาะเจ้าของ ขั้นที่ 5–6 จะเปิดให้คู่กรณีที่ตกลงกันแล้ว
create policy "owner reads contacts" on public.contacts for select to authenticated
using (user_id = (select auth.uid()) and (select private.is_student()));
create policy "owner updates contacts" on public.contacts for update to authenticated
using (user_id = (select auth.uid()) and (select private.is_student()))
with check (user_id = (select auth.uid()));

create policy "owner reads consents" on public.consents for select to authenticated
using (user_id = (select auth.uid()));

create policy "owner reads deletion requests" on public.deletion_requests for select to authenticated
using (user_id = (select auth.uid()));
create policy "owner requests deletion" on public.deletion_requests for insert to authenticated
with check (user_id = (select auth.uid()) and (select private.is_student()));
create policy "owner cancels deletion" on public.deletion_requests for update to authenticated
using (user_id = (select auth.uid()) and status = 'pending')
with check (user_id = (select auth.uid()) and status = 'cancelled');
