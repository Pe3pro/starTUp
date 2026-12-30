"use client";

import { useActionState } from "react";
import { Area, Check, Field, Message, Submit } from "@/components/form";
import { PhotoInput } from "@/components/PhotoInput";
import { TagInput } from "@/components/TagInput";
import type { FormState } from "@/lib/account";
import { shrinkPhotos } from "@/lib/shrink";
import { requestDeletion, saveProfile } from "./actions";
import { useL } from "@/components/Lang";

export function ProfileForm({ initial, photo, skills, lookingFor }: { initial: Record<string, string>; photo?: string; skills: string[]; lookingFor: string[] }) {
  const { t } = useL();
  const [state, action] = useActionState(async (previous: FormState, form: FormData): Promise<FormState> => {
    try {
      await shrinkPhotos(form);
    } catch {
      return { error: "เปิดรูปนี้ไม่ได้ เลือกรูป JPG, PNG หรือ WebP", values: previous.values };
    }
    return saveProfile(previous, form);
  }, {});
  const v = state.values ?? initial;
  return (
    <form action={action} className="flex flex-col gap-5">
      <PhotoInput label={t("รูปโปรไฟล์")} current={photo} />
      <Field label={t("ชื่อที่ให้เพื่อนเห็น")} name="display_name" required maxLength={80} defaultValue={v.display_name} />
      <Field label={t("คณะ")} name="faculty" maxLength={100} defaultValue={v.faculty} />
      <Area label={t("แนะนำตัว")} name="bio" maxLength={1000} defaultValue={v.bio} />
      <TagInput label={t("ทักษะ")} name="skills" max={20} initial={skills} placeholder={t("เช่น Marketing, Coding")} />
      <TagInput label={t("กำลังมองหา")} name="looking_for" max={10} tone="bg-pink/55" initial={lookingFor} placeholder={t("เช่น ทีมแข่งแผนธุรกิจ")} />
      <Area label={t("มองหาทีมหรืองานแบบไหน")} name="looking_note" maxLength={500} rows={3} defaultValue={v.looking_note} placeholder={t("เช่น อยากทำโปรเจกต์ที่ได้ลงมือจริง ถนัดงานเบื้องหลัง")} />
      <Field label={t("ช่วงที่ว่าง")} name="availability" maxLength={100} defaultValue={v.availability} placeholder={t("เช่น เสาร์อาทิตย์ 6–10 ชม. ต่อสัปดาห์")} />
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
