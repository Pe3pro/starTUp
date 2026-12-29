"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Field, Message, Submit } from "@/components/form";
import { login } from "./actions";

export function LoginForm() {
  const [state, action] = useActionState(login, {});
  return (
    <form action={action} className="flex flex-col gap-5">
      <p>ใช้บัญชีเดียวกับระบบของ มธ. ไม่ต้องสมัครใหม่ เข้าได้เฉพาะนักศึกษาที่มีอีเมล @dome.tu.ac.th</p>
      <Message state={state} />
      <Field label="รหัสนักศึกษา" name="student_id" required inputMode="email" autoCapitalize="none" autoComplete="username" maxLength={40} placeholder="6612345678" hint="ตัวเลข 10 หลัก ไม่ใช่อีเมลแบบชื่อ" defaultValue={state.values?.student_id} />
      <Field label="รหัสผ่าน มธ." name="password" type="password" required autoComplete="current-password" hint="รหัสเดียวกับที่ใช้เข้าระบบ มธ. ส่งไปตรวจกับมหาวิทยาลัยเท่านั้น เว็บไม่เก็บไว้" />
      <label className="flex items-start gap-3">
        <input type="checkbox" name="consent" defaultChecked={state.values?.consent === "on"} className="mt-1 size-6 flex-none accent-forest" />
        <span>
          เข้าใช้ครั้งแรก: ฉันยอมรับ{" "}
          <Link href="/privacy" target="_blank" className="font-semibold underline">นโยบายข้อมูลส่วนตัว</Link>{" "}
          และยินยอมให้เก็บข้อมูลตามที่ระบุ
        </span>
      </label>
      <Submit>เข้าสู่ระบบ</Submit>
    </form>
  );
}
