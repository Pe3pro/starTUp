import "server-only";
import { createClient } from "@supabase/supabase-js";

/** ข้ามสิทธิ์ทุกอย่างในฐานข้อมูล ใช้เฉพาะตอนล็อกอินหลัง TU API ยืนยันแล้ว และตอนส่งหรือลบ CV หลังตรวจสิทธิ์แล้ว */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
