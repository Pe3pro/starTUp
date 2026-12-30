-- แนบ CV หรือ resume กับใบสมัคร เก็บแยกจากรูป เห็นเฉพาะคนสมัครกับเจ้าของโพสต์

alter table public.applications
  add column file_path text not null default '',
  add column file_name text not null default '' check (char_length(file_name) <= 120),
  add constraint file_has_name check ((file_path = '') = (file_name = ''));
create unique index on public.applications (file_path) where file_path <> '';

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('resumes', 'resumes', false, 4194304, array[
  'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'image/jpeg', 'image/png'
]);

-- แนบได้เฉพาะไฟล์ที่ตัวเองอัปโหลดขึ้นมาแล้วจริง
create function private.check_application_file() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.file_path <> '' and not (
    split_part(new.file_path, '/', 1) = (select auth.uid())::text
    and exists (select 1 from storage.objects where bucket_id = 'resumes' and name = new.file_path)
  ) then
    raise exception 'not_allowed';
  end if;
  return new;
end $$;
create trigger check_application_file before insert on public.applications for each row execute function private.check_application_file();

-- เจ้าของโพสต์เปิดได้ระหว่างที่ใบสมัครยังรอคำตอบหรือรับแล้ว ถอนหรือปฏิเสธแล้วเปิดไม่ได้
create function private.can_see_resume(p_path text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.applications a join public.openings o on o.id = a.opening_id
    where a.file_path = p_path and a.status in ('pending', 'accepted') and o.owner_id = (select auth.uid())
  )
$$;
create function private.resume_in_use(p_path text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.applications where file_path = p_path and status in ('pending', 'accepted'))
$$;
revoke execute on function private.check_application_file(), private.can_see_resume(text), private.resume_in_use(text) from public, anon, authenticated;
grant execute on function private.can_see_resume(text), private.resume_in_use(text) to authenticated;

grant insert (file_path, file_name) on public.applications to authenticated;

create policy "students upload resumes" on storage.objects for insert to authenticated
with check (bucket_id = 'resumes' and (select private.is_student()) and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "applicant and owner read resumes" on storage.objects for select to authenticated
using (bucket_id = 'resumes' and (select private.is_student())
  and ((storage.foldername(name))[1] = (select auth.uid())::text or private.can_see_resume(name)));
create policy "applicant deletes unused resumes" on storage.objects for delete to authenticated
using (bucket_id = 'resumes' and (select private.is_student()) and (storage.foldername(name))[1] = (select auth.uid())::text
  and not private.resume_in_use(name));
