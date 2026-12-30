-- โปรไฟล์แบบมีพอร์ต: รูปโปรไฟล์ ผลงาน tag ที่มองหา และรูปในโพสต์
-- เพิ่มคอลัมน์และตารางใหม่เท่านั้น เว็บรุ่นเดิมยังใช้ฐานข้อมูลนี้ได้

alter table public.profiles
  add column photo_path text not null default '',
  add column looking_for text[] not null default '{}' check (cardinality(looking_for) <= 10 and char_length(array_to_string(looking_for, ',')) <= 300),
  add column looking_note text not null default '' check (char_length(looking_note) <= 500),
  add column availability text not null default '' check (char_length(availability) <= 100);

alter table public.projects
  add column photo_path text not null default '',
  add column looking_for text[] not null default '{}' check (cardinality(looking_for) <= 10 and char_length(array_to_string(looking_for, ',')) <= 300),
  add column looking_note text not null default '' check (char_length(looking_note) <= 500);

alter table public.openings
  add column photo_path text not null default '',
  add column looking_for text[] not null default '{}' check (cardinality(looking_for) <= 10 and char_length(array_to_string(looking_for, ',')) <= 300),
  add column looking_note text not null default '' check (char_length(looking_note) <= 500);

alter table public.gear_requests add column photo_path text not null default '';

create table public.portfolio_items (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references public.profiles on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 80),
  photo_path text not null check (photo_path <> ''),
  created_at timestamptz not null default now()
);
create index on public.portfolio_items (owner_id);

-- หาว่ารูปถูกใช้ที่ไหน ตอนตรวจสิทธิ์ดูรูป
create index on public.portfolio_items (photo_path);
create index on public.profiles (photo_path) where photo_path <> '';
create index on public.projects (photo_path) where photo_path <> '';
create index on public.openings (photo_path) where photo_path <> '';
create index on public.gear_requests (photo_path) where photo_path <> '';

-- ───────── ใส่ได้เฉพาะรูปที่ตัวเองอัปโหลด ─────────

create function private.check_photo() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.photo_path <> '' and (tg_op = 'INSERT' or new.photo_path <> old.photo_path) and not private.own_photo(new.photo_path) then
    raise exception 'not_allowed';
  end if;
  return new;
end $$;
create trigger check_photo before insert or update of photo_path on public.profiles for each row execute function private.check_photo();
create trigger check_photo before insert or update of photo_path on public.projects for each row execute function private.check_photo();
create trigger check_photo before insert or update of photo_path on public.openings for each row execute function private.check_photo();
create trigger check_photo before insert or update of photo_path on public.gear_requests for each row execute function private.check_photo();
create trigger check_photo before insert or update of photo_path on public.portfolio_items for each row execute function private.check_photo();

create function private.check_portfolio_size() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtextextended('portfolio:' || new.owner_id::text, 0));
  if (select count(*) from public.portfolio_items where owner_id = new.owner_id) >= 12 then
    raise exception 'portfolio_full';
  end if;
  return new;
end $$;
create trigger check_portfolio_size before insert on public.portfolio_items for each row execute function private.check_portfolio_size();

-- ───────── ใครเห็นรูป ─────────

-- รูปที่เจ้าของเลือกแสดงในโปรไฟล์หรือโพสต์ นักศึกษาทุกคนเห็นได้
create function private.is_shown_photo(p_path text) returns boolean
language sql stable security definer set search_path = '' as $$
  select p_path <> '' and (
    exists (select 1 from public.profiles where photo_path = p_path)
    or exists (select 1 from public.portfolio_items where photo_path = p_path)
    or exists (select 1 from public.projects where photo_path = p_path)
    or exists (select 1 from public.openings where photo_path = p_path)
    or exists (select 1 from public.gear_requests where photo_path = p_path)
  )
$$;

-- รูปของที่ยืมและรูปหลักฐาน ลบไม่ได้
create function private.is_loan_photo(p_path text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.items where photo_path = p_path)
    or exists (select 1 from public.loans where item_photo_path = p_path)
    or exists (select 1 from public.loan_photos where path = p_path)
$$;

create policy "students read shown photos" on storage.objects for select to authenticated
using (bucket_id = 'photos' and (select private.is_student()) and private.is_shown_photo(name));
create policy "owner deletes unused photos" on storage.objects for delete to authenticated
using (bucket_id = 'photos' and (select private.is_student()) and (storage.foldername(name))[1] = (select auth.uid())::text
  and not private.is_loan_photo(name) and not private.is_shown_photo(name));

-- ───────── สิทธิ์ ─────────

revoke execute on function private.check_photo(), private.check_portfolio_size(),
  private.is_shown_photo(text), private.is_loan_photo(text) from public, anon, authenticated;
grant execute on function private.is_shown_photo(text), private.is_loan_photo(text) to authenticated;

grant update (photo_path, looking_for, looking_note, availability) on public.profiles to authenticated;
grant insert (photo_path, looking_for, looking_note), update (photo_path, looking_for, looking_note) on public.projects to authenticated;
grant insert (photo_path, looking_for, looking_note), update (photo_path, looking_for, looking_note) on public.openings to authenticated;
grant insert (photo_path), update (photo_path) on public.gear_requests to authenticated;

alter table public.portfolio_items enable row level security;
revoke all on public.portfolio_items from anon, authenticated;
grant all on public.portfolio_items to service_role;
grant select, delete, insert (title, photo_path) on public.portfolio_items to authenticated;
create policy "students read portfolios" on public.portfolio_items for select to authenticated using ((select private.is_student()));
create policy "owner adds portfolio" on public.portfolio_items for insert to authenticated
with check (owner_id = (select auth.uid()) and (select private.is_student()));
create policy "owner removes portfolio" on public.portfolio_items for delete to authenticated
using (owner_id = (select auth.uid()) and (select private.is_student()));
