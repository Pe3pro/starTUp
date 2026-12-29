"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Field, Message, Submit } from "@/components/form";
import { login } from "./actions";

export function LoginForm() {
  const [state, action] = useActionState(login, {});
  return (
    <form action={action} className="flex flex-col gap-5">
      <Message state={state} />
      <Field label="อีเมลมหาวิทยาลัย" name="email" type="email" required autoComplete="email" defaultValue={state.values?.email} />
      <Field label="รหัสผ่าน" name="password" type="password" required autoComplete="current-password" />
      <Submit>เข้าสู่ระบบ</Submit>
      <p>ยังไม่มีบัญชี <Link href="/signup" className="font-semibold underline">สมัครสมาชิก</Link></p>
      <p><Link href="/signup/check-email" className="font-semibold underline">ไม่ได้รับอีเมลยืนยัน</Link></p>
    </form>
  );
}
