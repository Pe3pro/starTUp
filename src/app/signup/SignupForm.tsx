"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Field, Message, Submit } from "@/components/form";
import { EMAIL_DOMAINS, MIN_PASSWORD } from "@/lib/account";
import { signup } from "./actions";

export function SignupForm() {
  const [state, action] = useActionState(signup, {});
  return (
    <form action={action} className="flex flex-col gap-5">
      <Message state={state} />
      <Field label="ชื่อที่ให้เพื่อนเห็น" name="display_name" required maxLength={80} autoComplete="nickname" defaultValue={state.values?.display_name} />
      <Field label="อีเมลมหาวิทยาลัย" name="email" type="email" required autoComplete="email" hint={`ลงท้ายด้วย @${EMAIL_DOMAINS.join(" หรือ @")}`} defaultValue={state.values?.email} />
      <Field label="รหัสผ่าน" name="password" type="password" required minLength={MIN_PASSWORD} autoComplete="new-password" hint={`อย่างน้อย ${MIN_PASSWORD} ตัวอักษร`} />
      <label className="flex items-start gap-3">
        <input type="checkbox" name="consent" required className="mt-1 size-6 flex-none accent-forest" />
        <span>
          ฉันยอมรับ{" "}
          <Link href="/privacy" target="_blank" className="font-semibold underline">นโยบายข้อมูลส่วนตัว</Link>{" "}
          และยินยอมให้เก็บข้อมูลตามที่ระบุ
        </span>
      </label>
      <Submit>สมัครสมาชิก</Submit>
      <p>มีบัญชีแล้ว <Link href="/login" className="font-semibold underline">เข้าสู่ระบบ</Link></p>
    </form>
  );
}
