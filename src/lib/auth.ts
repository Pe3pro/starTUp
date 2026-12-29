import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { isUniversityEmail } from "./account";
import { createClient, isSupabaseConfigured } from "./supabase/server";

/** นักศึกษาที่ยืนยันอีเมลแล้ว หรือ null — ถามเซิร์ฟเวอร์ Auth ทุกครั้ง ไม่เชื่อ cookie เฉยๆ */
export const getStudent = cache(async () => {
  await cookies(); // ทำให้หน้าที่เช็กล็อกอินถูกเรนเดอร์ทุกครั้ง ไม่ถูกสร้างค้างไว้ตอน build
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  const user = data.user;
  return user?.email && user.email_confirmed_at && isUniversityEmail(user.email) ? user : null;
});

export async function requireStudent() {
  const user = await getStudent();
  if (!user) redirect("/login");
  return { user, supabase: await createClient() };
}
