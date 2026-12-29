-- เข้าใช้ด้วยบัญชี มธ. เท่านั้น: เซิร์ฟเวอร์ของเว็บตรวจรหัสผ่านกับ TU API แล้วจึงสร้างบัญชี
-- ตารางในส่วนนี้เขียนได้ผ่านฟังก์ชันของ service_role เท่านั้น

-- อีเมลที่ TU API เพิ่งยืนยัน ใช้สร้างบัญชีได้ครั้งเดียว
create table private.tu_approvals (email text primary key, approved_at timestamptz not null default now());
-- บัญชีที่ผ่านการตรวจกับ TU API แล้ว
create table private.tu_accounts (user_id uuid primary key references auth.users on delete cascade);
alter table private.tu_approvals enable row level security;
alter table private.tu_accounts enable row level security;

create or replace function private.is_student() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from auth.users u
    where u.id = (select auth.uid())
      and u.email_confirmed_at is not null
      and exists (select 1 from private.tu_accounts t where t.user_id = u.id)
      and private.email_allowed(u.email)
  )
$$;

create or replace function private.check_signup() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.email is null or not private.email_allowed(new.email) then
    raise exception 'email_domain_not_allowed';
  end if;
  if coalesce(new.email_change, '') <> '' and not private.email_allowed(new.email_change) then
    raise exception 'email_domain_not_allowed';
  end if;
  if tg_op = 'INSERT' then
    -- กันการสมัครตรงผ่าน API ของ Supabase ด้วยอีเมลของคนอื่น
    delete from private.tu_approvals where email = lower(new.email) and approved_at > now() - interval '1 minute';
    if not found then
      raise exception 'tu_login_required';
    end if;
    if coalesce(new.raw_user_meta_data ->> 'consent_version', '') <> private.consent_version() then
      raise exception 'consent_required';
    end if;
  end if;
  return new;
end $$;

create or replace function private.create_account_rows() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name, faculty)
  values (
    new.id,
    left(coalesce(nullif(btrim(new.raw_user_meta_data ->> 'display_name'), ''), split_part(new.email, '@', 1)), 80),
    left(coalesce(btrim(new.raw_user_meta_data ->> 'faculty'), ''), 100)
  );
  insert into private.tu_accounts (user_id) values (new.id);
  insert into public.contacts (user_id) values (new.id);
  insert into public.consents (user_id, version) values (new.id, private.consent_version());
  return new;
end $$;

-- จำกัดการลองรหัสผ่าน: 5 ครั้งต่อรหัสนักศึกษาใน 15 นาที
create table private.login_attempts (
  student_id text not null,
  attempted_at timestamptz not null default now()
);
create index on private.login_attempts (student_id, attempted_at);
alter table private.login_attempts enable row level security;

create function public.take_login_attempt(p_student_id text) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtextextended('login:' || p_student_id, 0));
  delete from private.login_attempts where attempted_at < now() - interval '15 minutes';
  if (select count(*) from private.login_attempts where student_id = p_student_id) >= 5 then
    return false;
  end if;
  insert into private.login_attempts (student_id) values (p_student_id);
  return true;
end $$;

create function public.clear_login_attempts(p_student_id text) returns void
language sql security definer set search_path = '' as $$
  delete from private.login_attempts where student_id = p_student_id
$$;

create function public.find_account(p_email text)
returns table (id uuid, tu_verified boolean, confirmed boolean)
language sql stable security definer set search_path = '' as $$
  select u.id, exists (select 1 from private.tu_accounts t where t.user_id = u.id), u.email_confirmed_at is not null
  from auth.users u where u.email = lower(p_email) and not u.is_sso_user
$$;

create function public.approve_account(p_email text) returns void
language sql security definer set search_path = '' as $$
  insert into private.tu_approvals (email) values (lower(p_email))
  on conflict (email) do update set approved_at = now()
$$;

create function public.mark_tu_account(p_user_id uuid) returns void
language sql security definer set search_path = '' as $$
  insert into private.tu_accounts (user_id) values (p_user_id) on conflict do nothing
$$;

revoke execute on function public.take_login_attempt(text), public.clear_login_attempts(text), public.find_account(text), public.approve_account(text), public.mark_tu_account(uuid) from public, anon, authenticated;
grant execute on function public.take_login_attempt(text), public.clear_login_attempts(text), public.find_account(text), public.approve_account(text), public.mark_tu_account(uuid) to service_role;
