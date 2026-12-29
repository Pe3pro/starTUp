-- แก้จากการทดสอบขั้นที่ 5–6

-- คนค้างค่าปรับเปิดประกาศหาของที่เคยปิดไว้กลับมาไม่ได้ เหมือนกับการโพสต์ใหม่
create function private.check_reopen() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if private.owes_penalty(new.owner_id) then raise exception 'penalty_outstanding'; end if;
  return new;
end $$;
revoke execute on function private.check_reopen() from public, anon, authenticated;
create trigger check_reopen before update on public.gear_requests for each row
when (old.status = 'closed' and new.status = 'open') execute function private.check_reopen();

-- ของที่เลยกำหนดแต่ยังไม่ได้คืน ถือว่ายังถูกยืมอยู่ ตกลงให้คนอื่นตั้งแต่วันนี้ไม่ได้
create or replace function public.confirm_loan(p_loan uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare l public.loans := private.lock_loan(p_loan);
begin
  if l.lender_id <> auth.uid() then raise exception 'not_allowed'; end if;
  if l.status <> 'proposed' then raise exception 'already_changed'; end if;
  if l.ends_on < private.today() then raise exception 'date_in_past'; end if;
  if l.starts_on <= private.today() and exists (
    select 1 from public.loans where item_id = l.item_id and status = 'active' and ends_on < private.today()
  ) then raise exception 'double_booked'; end if;
  update public.loans set status = 'agreed', lender_confirmed_at = now() where id = l.id;
exception when exclusion_violation then
  raise exception 'double_booked';
end $$;
