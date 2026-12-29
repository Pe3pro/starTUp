"use client";

import { useActionState } from "react";
import { Check, Field, INPUT, Message, Submit } from "@/components/form";
import { requestDeletion, saveProfile } from "./actions";

export function ProfileForm({ initial }: { initial: Record<string, string> }) {
  const [state, action] = useActionState(saveProfile, {});
  const v = state.values ?? initial;
  return (
    <form action={action} className="flex flex-col gap-5">
      <Field label="ชื่อที่ให้เพื่อนเห็น" name="display_name" required maxLength={80} defaultValue={v.display_name} />
      <Field label="คณะ" name="faculty" maxLength={100} defaultValue={v.faculty} />
      <label className="block font-semibold">
        แนะนำตัว
        <textarea name="bio" rows={4} maxLength={1000} className={INPUT} defaultValue={v.bio} />
      </label>
      <Field label="ทักษะ" name="skills" maxLength={600} hint="คั่นด้วยจุลภาค เช่น ตัดต่อ, การแสดง" defaultValue={v.skills} />
      <Field label="ลิงก์ผลงาน" name="portfolio_url" type="url" maxLength={500} placeholder="https://" defaultValue={v.portfolio_url} />

      <fieldset className="mt-3 flex flex-col gap-5">
        <legend className="mb-1 font-display text-2xl">ช่องทางติดต่อ</legend>
        <p className="rounded-2xl bg-ice/55 p-4 leading-normal">คนอื่นยังไม่เห็น จะแสดงให้อีกฝ่ายเมื่อรับเข้าทีม รับเข้าทำงาน หรือตกลงยืมกันแล้ว</p>
        <Field label="LINE ID" name="line_id" maxLength={80} defaultValue={v.line_id} />
        <Field label="เบอร์โทร" name="phone" type="tel" maxLength={30} autoComplete="tel" defaultValue={v.phone} />
        <Field label="ช่องทางอื่น" name="other" maxLength={200} defaultValue={v.other} />
      </fieldset>
      <Message state={state} />
      <Submit>บันทึกโปรไฟล์</Submit>
    </form>
  );
}

export function DeletionForm() {
  const [state, action] = useActionState(requestDeletion, {});
  return (
    <form action={action} className="mt-4 flex flex-col gap-4">
      <Message state={state} />
      <Field label="เหตุผล (ไม่บังคับ)" name="reason" maxLength={500} />
      <Check name="sure" required>ฉันต้องการให้ลบบัญชีและข้อมูลของฉัน</Check>
      <Submit className="border-2 border-danger text-danger">ส่งคำขอลบบัญชี</Submit>
    </form>
  );
}
