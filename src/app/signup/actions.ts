"use server";

import { redirect } from "next/navigation";
import { CONSENT_VERSION, EMAIL_DOMAINS, field, isUniversityEmail, MIN_PASSWORD, type FormState } from "@/lib/account";
import { createClient } from "@/lib/supabase/server";

export async function signup(_: FormState, form: FormData): Promise<FormState> {
  const email = field(form, "email").toLowerCase();
  const displayName = field(form, "display_name");
  const password = String(form.get("password") ?? "");
  const values = { email, display_name: displayName };

  if (!displayName || displayName.length > 80) return { error: "ใส่ชื่อที่ให้เพื่อนเห็น ไม่เกิน 80 ตัวอักษร", values };
  if (!isUniversityEmail(email)) return { error: `ใช้อีเมลมหาวิทยาลัยที่ลงท้ายด้วย @${EMAIL_DOMAINS.join(" หรือ @")} เท่านั้น`, values };
  if (password.length < MIN_PASSWORD) return { error: `รหัสผ่านต้องมีอย่างน้อย ${MIN_PASSWORD} ตัวอักษร`, values };
  if (form.get("consent") !== "on") return { error: "ต้องยอมรับนโยบายข้อมูลส่วนตัวก่อนสมัคร", values };

  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { display_name: displayName, consent_version: CONSENT_VERSION } },
  });
  if (error) {
    return { error: error.status === 429 ? "ส่งอีเมลถี่เกินไป รอสักครู่แล้วลองใหม่" : "สมัครไม่สำเร็จ ลองใหม่อีกครั้ง", values };
  }
  redirect("/signup/check-email");
}

export async function resend(_: FormState, form: FormData): Promise<FormState> {
  const email = field(form, "email").toLowerCase();
  if (!isUniversityEmail(email)) return { error: "ใส่อีเมลมหาวิทยาลัยที่ใช้สมัคร" };
  const supabase = await createClient();
  const { error } = await supabase.auth.resend({ type: "signup", email });
  if (error?.status === 429) return { error: "ส่งอีเมลถี่เกินไป รอสักครู่แล้วลองใหม่", values: { email } };
  return { ok: "ถ้าอีเมลนี้มีบัญชีที่รอยืนยัน เราส่งลิงก์ใหม่ให้แล้ว", values: { email } };
}
