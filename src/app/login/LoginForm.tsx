"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Check, Field, Message, Submit } from "@/components/form";
import { login } from "./actions";
import { useL } from "@/components/Lang";

export function LoginForm() {
  const { t } = useL();
  const [state, action] = useActionState(login, {});
  return (
    <form action={action} className="flex flex-col gap-5">
      <p>{t("ใช้บัญชีเดียวกับระบบของ มธ. ไม่ต้องสมัครใหม่ เข้าได้เฉพาะนักศึกษาที่มีอีเมล @dome.tu.ac.th")}</p>
      <Message state={state} />
      <Field label={t("รหัสนักศึกษา")} name="student_id" required inputMode="email" autoCapitalize="none" autoComplete="username" maxLength={40} placeholder="6612345678" hint={t("ตัวเลข 10 หลัก ไม่ใช่อีเมลแบบชื่อ")} defaultValue={state.values?.student_id} />
      <Field label={t("รหัสผ่าน มธ.")} name="password" type="password" required autoComplete="current-password" hint={t("รหัสเดียวกับที่ใช้เข้าระบบ มธ. ส่งไปตรวจกับมหาวิทยาลัยเท่านั้น เว็บไม่เก็บไว้")} />
      <Check name="consent" defaultChecked={state.values?.consent === "on"}>
        {t("เข้าใช้ครั้งแรก: ฉันยอมรับ")}{" "}
        <Link href="/privacy" target="_blank" className="font-semibold underline underline-offset-4">{t("นโยบายข้อมูลส่วนตัว")}</Link>{" "}
        {t("และยินยอมให้เก็บข้อมูลตามที่ระบุ")}
      </Check>
      <Submit>{t("เข้าสู่ระบบ")}</Submit>
    </form>
  );
}
