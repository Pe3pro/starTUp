import { cookies } from "next/headers";
import { cache } from "react";
import type { User } from "@supabase/supabase-js";
import { isUniversityEmail } from "./account";
import { createClient, isSupabaseConfigured } from "./supabase/server";

/** นักศึกษาที่ล็อกอินอยู่ หรือ null — ถามเซิร์ฟเวอร์ Auth ทุกครั้ง ไม่เชื่อ cookie เฉยๆ */
export const getStudent = cache(async () => {
  await cookies(); // ทำให้หน้าที่เช็กล็อกอินถูกเรนเดอร์ทุกครั้ง ไม่ถูกสร้างค้างไว้ตอน build
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  const user = data.user;
  return user?.email && user.email_confirmed_at && isUniversityEmail(user.email) ? user : null;
});

// ชั่วคราว: ปิดการบังคับล็อกอินไปก่อน ยังไม่ล็อกอินก็ใช้บัญชีทดสอบนี้แทนเพื่อเทสต์ฟีเจอร์อื่นได้
const GUEST_STUDENT = { id: "00000000-0000-0000-0000-000000000000", email: "guest@dome.tu.ac.th" } as User;

export async function requireStudent() {
  const user = (await getStudent()) ?? GUEST_STUDENT;
  return { user, supabase: await createClient() };
}
