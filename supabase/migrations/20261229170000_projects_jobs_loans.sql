-- ขั้นที่ 5–6: หาทีม หางาน และยืมของ
-- โพสต์ใหม่เขียนตรงผ่าน RLS ส่วนการเปลี่ยนสถานะทุกอย่างต้องผ่านฟังก์ชันในไฟล์นี้

create extension if not exists btree_gist with schema extensions;

create function private.today() returns date language sql stable set search_path = ''
as $$ select (now() at time zone 'Asia/Bangkok')::date $$;

-- ───────── หาทีมและหางาน ─────────

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references public.profiles on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 100),
  details text not null check (char_length(btrim(details)) between 1 and 3000),
  category text not null check (char_length(category) between 1 and 40),
  starts_on date not null,
  ends_on date not null,
  closed boolean not null default false,
  created_at timestamptz not null default now(),
  check (ends_on >= starts_on)
);
create index on public.projects (created_at desc);
create index on public.projects (owner_id);

-- ใช้ร่วมกันทั้งตำแหน่งในทีม (มี project_id) และงานเดี่ยว (ไม่มี)
create table public.openings (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references public.profiles on delete cascade,
  project_id uuid references public.projects on delete cascade,
  role text not null check (char_length(btrim(role)) between 1 and 80),
  details text not null default '' check (char_length(details) <= 2000),
  category text not null default '' check (char_length(category) <= 40),
  headcount int not null check (headcount between 1 and 50),
  accepted_count int not null default 0,
  pay int check (pay between 0 and 1000000), -- บาทต่อคน, 0 = ได้ผลงานเก็บพอร์ตอย่างเดียว
  work_on date,
  place text not null default '' check (char_length(place) <= 120),
  closed boolean not null default false,
  created_at timestamptz not null default now(),
  check (accepted_count between 0 and headcount),
  constraint job_needs_details check (
    project_id is not null or (pay is not null and work_on is not null and btrim(place) <> '' and category <> '')
  )
);
create index on public.openings (project_id);
create index on public.openings (owner_id);
create index on public.openings (created_at desc) where project_id is null;

create table public.applications (
  id uuid primary key default gen_random_uuid(),
  opening_id uuid not null references public.openings on delete cascade,
  applicant_id uuid not null default auth.uid() references public.profiles on delete cascade,
  message text not null check (char_length(btrim(message)) between 1 and 1000),
  portfolio_url text not null default '' check (portfolio_url = '' or (portfolio_url ~* '^https?://[^[:space:]]+$' and char_length(portfolio_url) <= 500)),
  status text not null default 'pending' check (status in ('pending', 'accepted', 'rejected', 'withdrawn')),
  created_at timestamptz not null default now()
);
-- ถอนแล้วสมัครใหม่ได้ แต่ถูกปฏิเสธแล้วสมัครซ้ำไม่ได้
create unique index one_application on public.applications (opening_id, applicant_id) where status <> 'withdrawn';
create index on public.applications (applicant_id);

-- ───────── ยืมของ ─────────

create table public.gear_requests (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references public.profiles on delete cascade,
  project_id uuid references public.projects on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 100),
  details text not null default '' check (char_length(details) <= 2000),
  category text not null check (char_length(category) between 1 and 40),
  quantity int not null check (quantity between 1 and 100),
  starts_on date not null,
  ends_on date not null,
  budget int not null check (budget between 0 and 1000000), -- งบค่ายืมรวม, 0 = ขอยืมฟรี
  status text not null default 'open' check (status in ('open', 'matched', 'closed')),
  created_at timestamptz not null default now(),
  check (ends_on >= starts_on)
);
create index on public.gear_requests (created_at desc);
create index on public.gear_requests (project_id);
create index on public.gear_requests (owner_id);

create table public.items (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references public.profiles on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 100),
  condition text not null check (char_length(btrim(condition)) between 1 and 500),
  value int not null check (value between 1 and 10000000),
  photo_path text not null,
  created_at timestamptz not null default now()
);
create index on public.items (owner_id);

create table public.offers (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.gear_requests on delete cascade,
  item_id uuid not null references public.items on delete cascade,
  lender_id uuid not null default auth.uid() references public.profiles on delete cascade,
  fee int not null check (fee between 0 and 1000000),
  late_fee int not null check (late_fee between 0 and 1000000), -- บาทต่อวัน
  meet_place text not null check (char_length(btrim(meet_place)) between 1 and 200),
  status text not null default 'pending' check (status in ('pending', 'chosen', 'withdrawn')),
  created_at timestamptz not null default now()
);
create unique index one_offer_per_item on public.offers (request_id, item_id) where status <> 'withdrawn';
create index on public.offers (lender_id);

-- เก็บสำเนาเงื่อนไขของตัวเอง ไม่เปลี่ยนตามเมื่อเจ้าของแก้ข้อมูลของทีหลัง
create table public.loans (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.gear_requests on delete cascade,
  offer_id uuid not null references public.offers on delete cascade,
  item_id uuid not null references public.items on delete cascade,
  borrower_id uuid not null references public.profiles on delete cascade,
  lender_id uuid not null references public.profiles on delete cascade,
  item_name text not null,
  quantity int not null,
  condition text not null,
  item_value int not null,
  item_photo_path text not null,
  fee int not null,
  late_fee int not null,
  meet_place text not null,
  starts_on date not null,
  ends_on date not null,
  status text not null default 'proposed' check (status in ('proposed', 'agreed', 'active', 'owing', 'closed', 'cancelled')),
  borrower_confirmed_at timestamptz not null default now(),
  lender_confirmed_at timestamptz,
  fee_paid_at timestamptz,
  picked_up_at timestamptz,
  return_marked_at timestamptz, -- คนยืมแจ้งว่าคืนแล้ว
  returned_on date,             -- วันที่เจ้าของยืนยันว่าได้ของคืน
  closed_at timestamptz,
  created_at timestamptz not null default now(),
  -- ของชิ้นเดียวกันตกลงยืมวันทับกันไม่ได้ แม้กดยืนยันพร้อมกัน
  constraint no_double_booking exclude using gist (
    item_id extensions.gist_uuid_ops with =, daterange(starts_on, ends_on, '[]') with &&
  ) where (status in ('agreed', 'active'))
);
create unique index one_live_loan on public.loans (request_id) where status <> 'cancelled';
create index on public.loans (borrower_id);
create index on public.loans (lender_id);

create table public.loan_photos (
  id uuid primary key default gen_random_uuid(),
  loan_id uuid not null references public.loans on delete cascade,
  phase text not null check (phase in ('pickup', 'return')),
  path text not null unique,
  uploaded_by uuid not null references public.profiles on delete cascade,
  created_at timestamptz not null default now()
);
create index on public.loan_photos (loan_id);

create table public.penalties (
  loan_id uuid primary key references public.loans on delete cascade,
  days_late int not null default 0,
  late_amount int not null default 0,
  damage_amount int not null default 0,
  lost boolean not null default false,
  total int not null check (total > 0), -- ไม่เกินมูลค่าของที่ตกลงไว้
  note text not null default '' check (char_length(note) <= 500),
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

-- ───────── ฟังก์ชันช่วยตรวจสิทธิ์ ─────────

create function private.owns_project(p uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.projects where id = p and owner_id = (select auth.uid()) and not closed)
$$;

create function private.owns_opening(p uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.openings where id = p and owner_id = (select auth.uid()))
$$;

create function private.owns_request(p uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.gear_requests where id = p and owner_id = (select auth.uid()))
$$;

create function private.is_loan_party(p uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.loans where id = p and (select auth.uid()) in (borrower_id, lender_id))
$$;

create function private.can_apply(p uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.openings o left join public.projects p2 on p2.id = o.project_id
    where o.id = p and o.owner_id <> (select auth.uid()) and not o.closed
      and o.accepted_count < o.headcount and not coalesce(p2.closed, false)
      and (o.work_on is null or o.work_on >= private.today())
  )
$$;

create function private.can_offer(p_request uuid, p_item uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.gear_requests r left join public.projects p on p.id = r.project_id
    where r.id = p_request and not coalesce(p.closed, false)
      and r.owner_id <> (select auth.uid()) and r.status = 'open' and r.starts_on >= private.today()
  ) and exists (select 1 from public.items i where i.id = p_item and i.owner_id = (select auth.uid()))
$$;

create function private.owes_penalty(p uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.loans where borrower_id = p and status = 'owing')
$$;

-- เห็นช่องทางติดต่อกันได้เมื่อรับเข้าทีม รับเข้าทำงาน หรือตกลงยืมแล้วเท่านั้น
create function private.shares_contact(p uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.applications a join public.openings o on o.id = a.opening_id
    where a.status = 'accepted'
      and ((a.applicant_id = p and o.owner_id = (select auth.uid()))
        or (o.owner_id = p and a.applicant_id = (select auth.uid())))
  ) or exists (
    select 1 from public.loans l
    where l.status in ('agreed', 'active', 'owing', 'closed')
      and ((l.borrower_id = p and l.lender_id = (select auth.uid()))
        or (l.lender_id = p and l.borrower_id = (select auth.uid())))
  )
$$;

-- รูปของ: เจ้าของรูป คนหาที่ได้รับข้อเสนอ คู่กรณีของการยืม และแอดมิน
create function private.can_see_photo(p_path text) returns boolean
language sql stable security definer set search_path = '' as $$
  select private.is_admin() or exists (
    select 1 from public.items i join public.offers o on o.item_id = i.id
      join public.gear_requests r on r.id = o.request_id
    where i.photo_path = p_path and o.status <> 'withdrawn' and r.owner_id = (select auth.uid())
  ) or exists (
    select 1 from public.loans l left join public.loan_photos ph on ph.loan_id = l.id
    where p_path in (l.item_photo_path, ph.path) and (select auth.uid()) in (l.borrower_id, l.lender_id)
  )
$$;

-- รูปต้องอยู่ในโฟลเดอร์ของคนที่อัปโหลด และอัปโหลดขึ้นมาแล้วจริง
create function private.own_photo(p_path text) returns boolean
language sql stable security definer set search_path = '' as $$
  select split_part(p_path, '/', 1) = (select auth.uid())::text
     and exists (select 1 from storage.objects where bucket_id = 'photos' and name = p_path)
$$;

-- ───────── กฎตอนโพสต์ ─────────

create function private.check_dates() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_table_name = 'openings' then
    if new.work_on < private.today() then raise exception 'date_in_past'; end if;
  elsif tg_table_name = 'gear_requests' then
    if new.starts_on < private.today() then raise exception 'date_in_past'; end if;
    if private.owes_penalty(new.owner_id) then raise exception 'penalty_outstanding'; end if;
  elsif new.ends_on < private.today() then
    raise exception 'date_in_past';
  end if;
  return new;
end $$;
create trigger check_dates before insert on public.projects for each row execute function private.check_dates();
create trigger check_dates before insert on public.openings for each row execute function private.check_dates();
create trigger check_dates before insert on public.gear_requests for each row execute function private.check_dates();

-- ลบบัญชีระหว่างที่ยังยืมหรือค้างค่าปรับอยู่ไม่ได้
create function private.block_delete_with_live_loan() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from public.loans where old.id in (borrower_id, lender_id) and status in ('agreed', 'active', 'owing')) then
    raise exception 'loan_outstanding';
  end if;
  return old;
end $$;
create trigger block_delete_with_live_loan before delete on public.profiles
for each row execute function private.block_delete_with_live_loan();

-- ───────── การเปลี่ยนสถานะ: ใบสมัคร ─────────

create function public.set_application_status(p_id uuid, p_status text) returns void
language plpgsql security definer set search_path = '' as $$
declare a public.applications; o public.openings; v_opening uuid; me uuid := auth.uid();
begin
  if not private.is_student() then raise exception 'not_allowed'; end if;
  -- ล็อกตำแหน่งก่อนเสมอ จึงรับเกินจำนวนไม่ได้แม้กดพร้อมกัน
  select opening_id into v_opening from public.applications where id = p_id;
  select * into o from public.openings where id = v_opening for update;
  select * into a from public.applications where id = p_id for update;
  if not found then raise exception 'not_allowed'; end if;

  if p_status = 'withdrawn' then
    if a.applicant_id <> me then raise exception 'not_allowed'; end if;
    if a.status not in ('pending', 'accepted') then raise exception 'already_changed'; end if;
  elsif p_status in ('accepted', 'rejected') then
    if o.owner_id <> me then raise exception 'not_allowed'; end if;
    if a.status not in ('pending', 'accepted') or a.status = p_status then raise exception 'already_changed'; end if;
    if p_status = 'accepted' and o.accepted_count >= o.headcount then raise exception 'opening_full'; end if;
  else
    raise exception 'not_allowed';
  end if;

  update public.applications set status = p_status where id = p_id;
  update public.openings set accepted_count =
    (select count(*) from public.applications where opening_id = o.id and status = 'accepted') where id = o.id;
end $$;

-- รายชื่อสมาชิกที่รับแล้ว ไม่คืนข้อความหรือลิงก์ในใบสมัคร
create function public.project_members(p_project uuid)
returns table (opening_id uuid, user_id uuid, display_name text)
language sql stable security definer set search_path = '' as $$
  select a.opening_id, p.id, p.display_name
  from public.applications a
    join public.openings o on o.id = a.opening_id
    join public.profiles p on p.id = a.applicant_id
  where o.project_id = p_project and a.status = 'accepted' and private.is_student()
  order by a.created_at
$$;

-- ───────── การเปลี่ยนสถานะ: การยืม ─────────

create function public.choose_offer(p_offer uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare f public.offers; r public.gear_requests; i public.items; v_request uuid; v_loan uuid;
begin
  if not private.is_student() then raise exception 'not_allowed'; end if;
  select request_id into v_request from public.offers where id = p_offer;
  select * into r from public.gear_requests where id = v_request for update;
  if r.id is null or r.owner_id <> auth.uid() then raise exception 'not_allowed'; end if;
  select * into f from public.offers where id = p_offer for update;
  if r.status <> 'open' or f.status <> 'pending' then raise exception 'already_changed'; end if;
  if r.starts_on < private.today() then raise exception 'date_in_past'; end if;
  if private.owes_penalty(auth.uid()) then raise exception 'penalty_outstanding'; end if;
  select * into i from public.items where id = f.item_id;

  insert into public.loans (request_id, offer_id, item_id, borrower_id, lender_id, item_name, quantity, condition,
    item_value, item_photo_path, fee, late_fee, meet_place, starts_on, ends_on)
  values (r.id, f.id, i.id, r.owner_id, f.lender_id, i.name, r.quantity, i.condition,
    i.value, i.photo_path, f.fee, f.late_fee, f.meet_place, r.starts_on, r.ends_on)
  returning id into v_loan;
  update public.offers set status = 'chosen' where id = f.id;
  update public.gear_requests set status = 'matched' where id = r.id;
  return v_loan;
end $$;

create function private.lock_loan(p uuid) returns public.loans
language plpgsql security definer set search_path = '' as $$
declare l public.loans;
begin
  if not private.is_student() then raise exception 'not_allowed'; end if;
  select * into l from public.loans where id = p and auth.uid() in (borrower_id, lender_id) for update;
  if not found then raise exception 'not_allowed'; end if;
  return l;
end $$;

create function public.confirm_loan(p_loan uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare l public.loans := private.lock_loan(p_loan);
begin
  if l.lender_id <> auth.uid() then raise exception 'not_allowed'; end if;
  if l.status <> 'proposed' then raise exception 'already_changed'; end if;
  if l.ends_on < private.today() then raise exception 'date_in_past'; end if;
  update public.loans set status = 'agreed', lender_confirmed_at = now() where id = l.id;
exception when exclusion_violation then
  raise exception 'double_booked';
end $$;

-- ยกเลิกได้ทั้งสองฝ่ายจนถึงก่อนรับของ แล้วประกาศกลับมาเปิดรับข้อเสนอ
create function public.cancel_loan(p_loan uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare l public.loans := private.lock_loan(p_loan);
begin
  if l.status not in ('proposed', 'agreed') then raise exception 'already_changed'; end if;
  update public.loans set status = 'cancelled', closed_at = now() where id = l.id;
  update public.offers set status = 'withdrawn' where id = l.offer_id;
  update public.gear_requests set status = 'open' where id = l.request_id;
end $$;

create function public.add_loan_photo(p_loan uuid, p_path text) returns void
language plpgsql security definer set search_path = '' as $$
declare l public.loans := private.lock_loan(p_loan); v_phase text;
begin
  if not private.own_photo(p_path) then raise exception 'photo_required'; end if;
  v_phase := case l.status when 'agreed' then 'pickup' when 'active' then 'return' end;
  if v_phase is null then raise exception 'already_changed'; end if;
  if (select count(*) from public.loan_photos where loan_id = l.id and phase = v_phase) >= 10 then raise exception 'too_many_photos'; end if;
  insert into public.loan_photos (loan_id, phase, path, uploaded_by) values (l.id, v_phase, p_path, auth.uid());
end $$;

create function public.confirm_pickup(p_loan uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare l public.loans := private.lock_loan(p_loan);
begin
  if l.borrower_id <> auth.uid() then raise exception 'not_allowed'; end if;
  if l.status <> 'agreed' then raise exception 'already_changed'; end if;
  if not exists (select 1 from public.loan_photos where loan_id = l.id and phase = 'pickup') then raise exception 'photo_required'; end if;
  update public.loans set status = 'active', picked_up_at = now() where id = l.id;
end $$;

create function public.confirm_fee_paid(p_loan uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare l public.loans := private.lock_loan(p_loan);
begin
  if l.lender_id <> auth.uid() then raise exception 'not_allowed'; end if;
  if l.status not in ('agreed', 'active', 'owing', 'closed') or l.fee = 0 or l.fee_paid_at is not null then raise exception 'already_changed'; end if;
  update public.loans set fee_paid_at = now() where id = l.id;
end $$;

create function public.mark_returned(p_loan uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare l public.loans := private.lock_loan(p_loan);
begin
  if l.borrower_id <> auth.uid() then raise exception 'not_allowed'; end if;
  if l.status <> 'active' or l.return_marked_at is not null then raise exception 'already_changed'; end if;
  if not exists (select 1 from public.loan_photos where loan_id = l.id and phase = 'return') then raise exception 'photo_required'; end if;
  update public.loans set return_marked_at = now() where id = l.id;
end $$;

-- เจ้าของยืนยันว่าได้ของคืน ระบบคิดค่าปรับให้: (วันช้า × ค่าปรับต่อวัน) + ค่าซ่อม ไม่เกินมูลค่าของ
create function public.confirm_return(p_loan uuid, p_returned_on date, p_damage int, p_note text) returns int
language plpgsql security definer set search_path = '' as $$
declare l public.loans := private.lock_loan(p_loan); v_days int; v_late bigint; v_total int;
begin
  if l.lender_id <> auth.uid() then raise exception 'not_allowed'; end if;
  if l.status <> 'active' then raise exception 'already_changed'; end if;
  if p_returned_on is null or p_returned_on > private.today()
     or p_returned_on < (l.picked_up_at at time zone 'Asia/Bangkok')::date then raise exception 'bad_return_date'; end if;
  if p_damage is null or p_damage < 0 or p_damage > l.item_value then raise exception 'bad_damage'; end if;
  if p_damage > 0 and btrim(coalesce(p_note, '')) = '' then raise exception 'damage_note_required'; end if;
  if not exists (select 1 from public.loan_photos where loan_id = l.id and phase = 'return') then raise exception 'photo_required'; end if;

  v_days := greatest(p_returned_on - l.ends_on, 0);
  v_late := least(v_days::bigint * l.late_fee, l.item_value);
  v_total := least(v_late + p_damage, l.item_value);
  if v_total > 0 then
    insert into public.penalties (loan_id, days_late, late_amount, damage_amount, total, note)
    values (l.id, v_days, v_late, p_damage, v_total, btrim(coalesce(p_note, '')));
  end if;
  update public.loans set returned_on = p_returned_on,
    status = case when v_total > 0 then 'owing' else 'closed' end,
    closed_at = case when v_total > 0 then null else now() end
  where id = l.id;
  return v_total;
end $$;

-- ไม่คืน: แจ้งได้เมื่อเลยกำหนด 7 วัน จ่ายเท่ามูลค่าของ
create function public.report_lost(p_loan uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare l public.loans := private.lock_loan(p_loan);
begin
  if l.lender_id <> auth.uid() then raise exception 'not_allowed'; end if;
  if l.status <> 'active' then raise exception 'already_changed'; end if;
  if private.today() < l.ends_on + 7 then raise exception 'too_early'; end if;
  insert into public.penalties (loan_id, days_late, lost, total)
  values (l.id, private.today() - l.ends_on, true, l.item_value);
  update public.loans set status = 'owing' where id = l.id;
end $$;

create function public.confirm_penalty_paid(p_loan uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare l public.loans := private.lock_loan(p_loan);
begin
  if l.lender_id <> auth.uid() then raise exception 'not_allowed'; end if;
  if l.status <> 'owing' then raise exception 'already_changed'; end if;
  update public.penalties set paid_at = now() where loan_id = l.id;
  update public.loans set status = 'closed', closed_at = now() where id = l.id;
end $$;

-- ───────── สิทธิ์ ─────────

revoke execute on all functions in schema private from public, anon, authenticated;
grant execute on function
  private.is_student(), private.is_admin(), private.today(), private.owns_project(uuid), private.owns_opening(uuid),
  private.owns_request(uuid), private.is_loan_party(uuid), private.can_apply(uuid), private.can_offer(uuid, uuid),
  private.shares_contact(uuid), private.can_see_photo(text), private.own_photo(text)
to authenticated;

revoke execute on function
  public.set_application_status(uuid, text), public.project_members(uuid), public.choose_offer(uuid), public.confirm_loan(uuid),
  public.cancel_loan(uuid), public.add_loan_photo(uuid, text), public.confirm_pickup(uuid), public.confirm_fee_paid(uuid),
  public.mark_returned(uuid), public.confirm_return(uuid, date, int, text), public.report_lost(uuid), public.confirm_penalty_paid(uuid)
from public, anon;
grant execute on function
  public.set_application_status(uuid, text), public.project_members(uuid), public.choose_offer(uuid), public.confirm_loan(uuid),
  public.cancel_loan(uuid), public.add_loan_photo(uuid, text), public.confirm_pickup(uuid), public.confirm_fee_paid(uuid),
  public.mark_returned(uuid), public.confirm_return(uuid, date, int, text), public.report_lost(uuid), public.confirm_penalty_paid(uuid)
to authenticated;

alter table public.projects enable row level security;
alter table public.openings enable row level security;
alter table public.applications enable row level security;
alter table public.gear_requests enable row level security;
alter table public.items enable row level security;
alter table public.offers enable row level security;
alter table public.loans enable row level security;
alter table public.loan_photos enable row level security;
alter table public.penalties enable row level security;

revoke all on public.projects, public.openings, public.applications, public.gear_requests, public.items,
  public.offers, public.loans, public.loan_photos, public.penalties from anon, authenticated;
grant all on public.projects, public.openings, public.applications, public.gear_requests, public.items,
  public.offers, public.loans, public.loan_photos, public.penalties to service_role;
grant select on public.projects, public.openings, public.applications, public.gear_requests, public.items,
  public.offers, public.loans, public.loan_photos, public.penalties to authenticated;

grant insert (title, details, category, starts_on, ends_on), update (closed) on public.projects to authenticated;
grant insert (project_id, role, details, category, headcount, pay, work_on, place), update (closed) on public.openings to authenticated;
grant insert (opening_id, message, portfolio_url) on public.applications to authenticated;
grant insert (project_id, title, details, category, quantity, starts_on, ends_on, budget), update (status) on public.gear_requests to authenticated;
grant insert (name, condition, value, photo_path) on public.items to authenticated;
grant insert (request_id, item_id, fee, late_fee, meet_place), update (status) on public.offers to authenticated;

create policy "students read projects" on public.projects for select to authenticated using ((select private.is_student()));
create policy "students post projects" on public.projects for insert to authenticated
with check (owner_id = (select auth.uid()) and (select private.is_student()));
create policy "owner closes project" on public.projects for update to authenticated
using (owner_id = (select auth.uid()) and (select private.is_student())) with check (owner_id = (select auth.uid()));

create policy "students read openings" on public.openings for select to authenticated using ((select private.is_student()));
create policy "students post openings" on public.openings for insert to authenticated
with check (owner_id = (select auth.uid()) and (select private.is_student()) and (project_id is null or private.owns_project(project_id)));
create policy "owner closes opening" on public.openings for update to authenticated
using (owner_id = (select auth.uid()) and (select private.is_student())) with check (owner_id = (select auth.uid()));

create policy "applicant and owner read applications" on public.applications for select to authenticated
using ((select private.is_student()) and (applicant_id = (select auth.uid()) or private.owns_opening(opening_id)));
create policy "students apply" on public.applications for insert to authenticated
with check (applicant_id = (select auth.uid()) and (select private.is_student()) and private.can_apply(opening_id));

create policy "students read requests" on public.gear_requests for select to authenticated using ((select private.is_student()));
create policy "students post requests" on public.gear_requests for insert to authenticated
with check (owner_id = (select auth.uid()) and (select private.is_student()) and (project_id is null or private.owns_project(project_id)));
-- matched เปลี่ยนได้ผ่านฟังก์ชันของการยืมเท่านั้น
create policy "owner closes request" on public.gear_requests for update to authenticated
using (owner_id = (select auth.uid()) and (select private.is_student()) and status in ('open', 'closed'))
with check (owner_id = (select auth.uid()) and status in ('open', 'closed'));

create policy "owner and requester read items" on public.items for select to authenticated
using ((select private.is_student()) and (owner_id = (select auth.uid()) or exists (
  select 1 from public.offers o where o.item_id = items.id and private.owns_request(o.request_id) and o.status <> 'withdrawn'
)));
create policy "students add items" on public.items for insert to authenticated
with check (owner_id = (select auth.uid()) and (select private.is_student()) and private.own_photo(photo_path));

create policy "lender and requester read offers" on public.offers for select to authenticated
using ((select private.is_student()) and (lender_id = (select auth.uid()) or private.owns_request(request_id)));
create policy "students offer" on public.offers for insert to authenticated
with check (lender_id = (select auth.uid()) and (select private.is_student()) and private.can_offer(request_id, item_id));
create policy "lender withdraws offer" on public.offers for update to authenticated
using (lender_id = (select auth.uid()) and (select private.is_student()) and status = 'pending')
with check (lender_id = (select auth.uid()) and status = 'withdrawn');

create policy "parties read loans" on public.loans for select to authenticated
using ((select private.is_student()) and ((select auth.uid()) in (borrower_id, lender_id) or (select private.is_admin())));
create policy "parties read loan photos" on public.loan_photos for select to authenticated
using ((select private.is_student()) and (private.is_loan_party(loan_id) or (select private.is_admin())));
create policy "parties read penalties" on public.penalties for select to authenticated
using ((select private.is_student()) and (private.is_loan_party(loan_id) or (select private.is_admin())));

create policy "matched people read contacts" on public.contacts for select to authenticated
using ((select private.is_student()) and private.shares_contact(user_id));

-- ───────── รูป: ถังส่วนตัว ไฟล์ละไม่เกิน 5 MB ─────────

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', false, 5242880, array['image/jpeg', 'image/png', 'image/webp']);

create policy "students upload photos" on storage.objects for insert to authenticated
with check (bucket_id = 'photos' and (select private.is_student()) and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "allowed people read photos" on storage.objects for select to authenticated
using (bucket_id = 'photos' and (select private.is_student())
  and ((storage.foldername(name))[1] = (select auth.uid())::text or private.can_see_photo(name)));
