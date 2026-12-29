import "server-only";
import { randomUUID } from "node:crypto";
import type { createClient } from "./supabase/server";

type Db = Awaited<ReturnType<typeof createClient>>;
const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

export async function uploadPhoto(db: Db, userId: string, file: FormDataEntryValue | null): Promise<{ path: string } | { error: string }> {
  if (!(file instanceof File) || file.size === 0) return { error: "ยังไม่ได้เลือกรูป" };
  const ext = TYPES[file.type];
  if (!ext) return { error: "ใช้ได้เฉพาะรูป JPG, PNG หรือ WebP" };
  if (file.size > 5 * 1024 * 1024) return { error: "รูปต้องไม่เกิน 5 MB" };
  const path = `${userId}/${randomUUID()}.${ext}`;
  const { error } = await db.storage.from("photos").upload(path, file, { contentType: file.type });
  if (error) {
    console.error(`photo: ${error.message}`);
    return { error: "อัปโหลดรูปไม่สำเร็จ ลองใหม่อีกครั้ง" };
  }
  return { path };
}

/** ลิงก์ดูรูปชั่วคราว 1 ชั่วโมง ได้เฉพาะรูปที่คนดูมีสิทธิ์เห็น */
export async function photoUrls(db: Db, paths: string[]) {
  const urls = new Map<string, string>();
  if (!paths.length) return urls;
  const { data } = await db.storage.from("photos").createSignedUrls([...new Set(paths)], 3600);
  data?.forEach((d) => d.path && d.signedUrl && urls.set(d.path, d.signedUrl));
  return urls;
}
