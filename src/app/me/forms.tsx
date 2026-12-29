"use client";

import { useActionState } from "react";
import { Check, Field, INPUT, Message, Submit } from "@/components/form";
import { requestDeletion, saveProfile } from "./actions";
import { useL } from "@/components/Lang";

export function ProfileForm({ initial }: { initial: Record<string, string> }) {
  const { t } = useL();
  const [state, action] = useActionState(saveProfile, {});
  const v = state.values ?? initial;
  return (
    <form action={action} className="flex flex-col gap-5">
      <Field label={t("ชื่อที่ให้เพื่อนเห็น")} name="display_name" required maxLength={80} defaultValue={v.display_name} />
      <Field label={t("คณะ")} name="faculty" maxLength={100} defaultValue={v.faculty} />
      <label className="block font-semibold">
        {t("แนะนำตัว")}
        <textarea name="bio" rows={4} maxLength={1000} className={INPUT} defaultValue={v.bio} />
      </label>
      <Field label={t("ทักษะ")} name="skills" maxLength={600} hint={t("คั่นด้วยจุลภาค เช่น พรีเซนต์, ทำสไลด์, ตัดต่อ")} defaultValue={v.skills} />
      <Field label={t("ลิงก์ผลงาน")} name="portfolio_url" type="url" maxLength={500} placeholder="https://" defaultValue={v.portfolio_url} />

      <fieldset className="mt-3 flex flex-col gap-5">
        <legend className="mb-1 font-display text-2xl">{t("ช่องทางติดต่อ")}</legend>
        <p className="rounded-2xl bg-ice/55 p-4 leading-normal">{t("คนอื่นยังไม่เห็น จะแสดงให้อีกฝ่ายเมื่อรับเข้าทีม รับเข้าทำงาน หรือตกลงยืมกันแล้ว")}</p>
        <Field label="LINE ID" name="line_id" maxLength={80} defaultValue={v.line_id} />
        <Field label={t("เบอร์โทร")} name="phone" type="tel" maxLength={30} autoComplete="tel" defaultValue={v.phone} />
        <Field label={t("ช่องทางอื่น")} name="other" maxLength={200} defaultValue={v.other} />
      </fieldset>
      <Message state={state} />
      <Submit>{t("บันทึกโปรไฟล์")}</Submit>
    </form>
  );
}

export function DeletionForm() {
  const { t } = useL();
  const [state, action] = useActionState(requestDeletion, {});
  return (
    <form action={action} className="mt-4 flex flex-col gap-4">
      <Message state={state} />
      <Field label={t("เหตุผล (ไม่บังคับ)")} name="reason" maxLength={500} />
      <Check name="sure" required>{t("ฉันต้องการให้ลบบัญชีและข้อมูลของฉัน")}</Check>
      <Submit className="border-2 border-danger text-danger">{t("ส่งคำขอลบบัญชี")}</Submit>
    </form>
  );
}
