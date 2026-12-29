"use client";

import { useActionState } from "react";
import { Field, Message, Submit } from "@/components/form";
import { resend } from "../actions";

export function ResendForm() {
  const [state, action] = useActionState(resend, {});
  return (
    <form action={action} className="flex flex-col gap-4">
      <Message state={state} />
      <Field label="อีเมลที่ใช้สมัคร" name="email" type="email" required autoComplete="email" defaultValue={state.values?.email} />
      <Submit>ส่งลิงก์ยืนยันอีกครั้ง</Submit>
    </form>
  );
}
