"use server";

import { revalidatePath } from "next/cache";
import { field, type FormState } from "@/lib/account";
import { requireStudent } from "@/lib/auth";

export async function saveProfile(_: FormState, form: FormData): Promise<FormState> {
  const { user, supabase } = await requireStudent();
  const values = Object.fromEntries(
    ["display_name", "faculty", "bio", "skills", "portfolio_url", "line_id", "phone", "other"].map((k) => [k, field(form, k)]),
  );
  const skills = [...new Set(values.skills.split(",").map((s) => s.trim()).filter(Boolean))];

  if (!values.display_name) return { error: "ใส่ชื่อที่ให้เพื่อนเห็น", values };
  if (skills.length > 20) return { error: "ใส่ทักษะได้ไม่เกิน 20 อย่าง", values };
  if (values.portfolio_url && !/^https?:\/\/\S+$/i.test(values.portfolio_url)) {
    return { error: "ลิงก์ผลงานต้องขึ้นต้นด้วย http:// หรือ https://", values };
  }

  const { display_name, faculty, bio, portfolio_url, line_id, phone, other } = values;
  const profile = await supabase.from("profiles").update({ display_name, faculty, bio, skills, portfolio_url }).eq("id", user.id).select("id").single();
  const contact = await supabase.from("contacts").update({ line_id, phone, other }).eq("user_id", user.id).select("user_id").single();
  if (profile.error || contact.error) return { error: "บันทึกไม่สำเร็จ ตรวจความยาวข้อความแล้วลองใหม่", values };

  revalidatePath("/me");
  return { ok: "บันทึกโปรไฟล์แล้ว", values };
}

export async function requestDeletion(_: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await requireStudent();
  if (form.get("sure") !== "on") return { error: "ติ๊กช่องยืนยันก่อนส่งคำขอ" };
  const { error } = await supabase.from("deletion_requests").insert({ reason: field(form, "reason").slice(0, 500) });
  if (error && error.code !== "23505") return { error: "ส่งคำขอไม่สำเร็จ ลองใหม่อีกครั้ง" };
  revalidatePath("/me");
  return {};
}

export async function cancelDeletion() {
  const { user, supabase } = await requireStudent();
  const { error } = await supabase.from("deletion_requests").update({ status: "cancelled" }).eq("user_id", user.id).eq("status", "pending");
  if (error) throw new Error("cancel_failed");
  revalidatePath("/me");
}
