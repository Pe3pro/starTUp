-- ปิดช่องโหว่ของ CV: ลิงก์ที่ใช้ได้หลังปฏิเสธ ไฟล์ปลอมชนิด และไฟล์ที่ค้างหลังลบบัญชี

-- เจ้าของโพสต์ดาวน์โหลดผ่านเว็บเท่านั้น (/applications/[id]/cv) ซึ่งตรวจสถานะใบสมัครทุกครั้ง
-- ถ้าอ่านจากที่เก็บไฟล์ได้เอง จะสร้างลิงก์อายุยาวเก็บไว้ใช้หลังปฏิเสธได้
drop policy "applicant and owner read resumes" on storage.objects;
drop function private.can_see_resume(text);
create policy "applicant reads own resumes" on storage.objects for select to authenticated
using (bucket_id = 'resumes' and (select private.is_student()) and (storage.foldername(name))[1] = (select auth.uid())::text);

-- นามสกุลที่คนดาวน์โหลดเห็น ต้องเป็นชนิดที่รับ และตรงกับไฟล์ที่เก็บไว้
alter table public.applications add constraint file_type_allowed check (
  file_path = '' or coalesce(
    file_path ~ '\.(pdf|doc|docx|jpg|jpeg|png)$'
    and substring(file_path from '\.([a-z]+)$') = lower(substring(file_name from '\.([A-Za-z]+)$')), false)
);

create or replace function private.check_application_file() returns trigger language plpgsql security definer set search_path = '' as $$
declare v_type text;
begin
  if new.file_path = '' then return new; end if;
  select metadata ->> 'mimetype' into v_type from storage.objects where bucket_id = 'resumes' and name = new.file_path;
  if split_part(new.file_path, '/', 1) is distinct from (select auth.uid())::text
    or v_type is distinct from (case substring(new.file_path from '\.([a-z]+)$')
      when 'pdf' then 'application/pdf'
      when 'doc' then 'application/msword'
      when 'docx' then 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      when 'jpg' then 'image/jpeg'
      when 'jpeg' then 'image/jpeg'
      when 'png' then 'image/png'
      else 'not_allowed' end)
  then
    raise exception 'not_allowed';
  end if;
  return new;
end $$;

-- ฐานข้อมูลลบไฟล์ในที่เก็บเองไม่ได้ จึงไม่ยอมให้ลบบัญชีที่ยังมี CV ค้างอยู่ ใช้ `npm run account:delete` แทน
create function private.block_delete_with_resumes() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from storage.objects where bucket_id = 'resumes' and name like old.id::text || '/%') then
    raise exception 'resumes_remain';
  end if;
  return old;
end $$;
revoke execute on function private.block_delete_with_resumes() from public, anon, authenticated;
create trigger block_delete_with_resumes before delete on public.profiles
for each row execute function private.block_delete_with_resumes();
