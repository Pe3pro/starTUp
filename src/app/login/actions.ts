"use server";

import { redirect } from "next/navigation";
import { field, type FormState } from "@/lib/account";
import { createClient } from "@/lib/supabase/server";

export async function login(_: FormState, form: FormData): Promise<FormState> {
  const email = field(form, "email").toLowerCase();
  const password = String(form.get("password") ?? "");
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    const message =
      error.code === "email_not_confirmed" ? "ยังไม่ได้ยืนยันอีเมล กดลิงก์ในอีเมลก่อน"
      : error.status === 429 ? "ลองหลายครั้งเกินไป รอสักครู่แล้วลองใหม่"
      : error.status === 400 ? "อีเมลหรือรหัสผ่านไม่ถูกต้อง"
      : "เข้าสู่ระบบไม่สำเร็จ ลองใหม่อีกครั้ง";
    return { error: message, values: { email } };
  }
  redirect("/me");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
