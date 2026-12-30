import "server-only";
import { randomUUID } from "node:crypto";
import { resumeProblem, resumeType } from "./resume";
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

/** รูปที่ไม่บังคับ ไม่ได้เลือกรูปมาจะได้ path ว่าง */
export async function optionalPhoto(db: Db, userId: string, file: FormDataEntryValue | null) {
  return file instanceof File && file.size > 0 ? uploadPhoto(db, userId, file) : { path: "" };
}

/** CV ที่แนบมากับใบสมัคร ไม่ได้แนบมาจะได้ค่าว่าง */
export async function uploadResume(db: Db, userId: string, file: FormDataEntryValue | null): Promise<{ file_path?: string; file_name?: string } | { error: string }> {
  if (!(file instanceof File) || file.size === 0) return {};
  const problem = resumeProblem(file);
  const kind = resumeType(file.name);
  if (problem || !kind) return { error: problem ?? "ใช้ได้เฉพาะไฟล์ PDF, Word, JPG หรือ PNG" };
  const file_path = `${userId}/${randomUUID()}.${kind.ext}`;
  // ส่งเป็นข้อมูลดิบ ชนิดไฟล์จะได้ตรงกับนามสกุลเสมอ
  const { error } = await db.storage.from("resumes").upload(file_path, await file.arrayBuffer(), { contentType: kind.type });
  if (error) {
    console.error(`resume: ${error.message}`);
    return { error: "อัปโหลดไฟล์ไม่สำเร็จ ลองใหม่อีกครั้ง" };
  }
  const base = file.name.slice(0, file.name.lastIndexOf(".")).replace(/[\p{Cc}\p{Cf}/\\]/gu, "").trim().slice(0, 100) || "resume";
  return { file_path, file_name: `${base}.${kind.ext}` };
}

export async function dropResume(db: Db, path?: string) {
  if (!path) return;
  const { error } = await db.storage.from("resumes").remove([path]);
  if (error) console.error(`resume: ${error.message}`);
}

/** ลิงก์ดาวน์โหลด CV ชั่วคราว 1 ชั่วโมง ให้ดาวน์โหลดเสมอ ไม่เปิดในเว็บ */
export async function resumeUrl(db: Db, path?: string, name?: string) {
  if (!path) return undefined;
  const { data } = await db.storage.from("resumes").createSignedUrl(path, 3600, { download: name || true });
  return data?.signedUrl;
}

/** ลบไฟล์ที่ไม่ได้ใช้แล้ว ฐานข้อมูลไม่ยอมให้ลบรูปที่ยังแสดงอยู่หรือเป็นหลักฐานการยืม */
export async function dropPhoto(db: Db, path: string) {
  if (!path) return;
  const { error } = await db.storage.from("photos").remove([path]);
  if (error) console.error(`photo: ${error.message}`);
}

/** ลิงก์ดูรูปชั่วคราว 1 ชั่วโมง ได้เฉพาะรูปที่คนดูมีสิทธิ์เห็น */
export async function photoUrls(db: Db, paths: string[]) {
  const urls = new Map<string, string>();
  const wanted = [...new Set(paths.filter(Boolean))];
  if (!wanted.length) return urls;
  const { data } = await db.storage.from("photos").createSignedUrls(wanted, 3600);
  data?.forEach((d) => d.path && d.signedUrl && urls.set(d.path, d.signedUrl));
  return urls;
}
