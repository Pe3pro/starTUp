import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export const isSupabaseConfigured = () =>
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);

export async function createClient() {
  const store = await cookies();
  // ชั่วคราว: ยังไม่ตั้งค่า Supabase ก็ไม่ให้พัง ใช้ค่าหลอกแทนเพื่อไม่ให้ requireStudent() throw ตอนยังไม่ล็อกอินจริง
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "http://localhost:54321";
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "placeholder-anon-key";
  return createServerClient(url, key, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // เรียกจาก Server Component เขียน cookie ไม่ได้ proxy.ts เป็นคนต่ออายุ session ให้
        }
      },
    },
  });
}
