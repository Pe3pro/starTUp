// ตรวจบัญชีกับ TU API เรียกจากฝั่งเซิร์ฟเวอร์เท่านั้น ห้าม log หรือเก็บรหัสผ่าน
// เอกสาร: https://restapi.tu.ac.th/home/documents/Authen.html
import { isUniversityEmail } from "./account.ts";

const TU_API_URL = "https://restapi.tu.ac.th/api/v1/auth/Ad/verify";

export type TuResult =
  | { ok: true; email: string; name: string; faculty: string }
  | { ok: false; reason: "credentials" | "not_student" | "unavailable" };

const text = (value: unknown) => (typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "");

export async function verifyTuAccount(studentId: string, password: string): Promise<TuResult> {
  const unavailable = (why: string): TuResult => {
    console.error(`TU API: ${why}`);
    return { ok: false, reason: "unavailable" };
  };
  const key = process.env.TU_API_KEY;
  if (!key) return unavailable("ยังไม่ได้ตั้ง TU_API_KEY");

  let status: number;
  let body: Record<string, unknown>;
  try {
    const response = await fetch(process.env.TU_API_URL || TU_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Application-Key": key },
      body: JSON.stringify({ UserName: studentId, PassWord: password }),
      signal: AbortSignal.timeout(10_000),
      redirect: "error",
      cache: "no-store",
    });
    status = response.status;
    body = (await response.json()) ?? {};
  } catch (error) {
    return unavailable(error instanceof Error ? error.name : "เรียกไม่สำเร็จ");
  }

  if (status === 400) return { ok: false, reason: "credentials" };
  if (status !== 200) return unavailable(`HTTP ${status}`);
  if (body.status !== true) return { ok: false, reason: "credentials" };

  const email = text(body.email).toLowerCase();
  // เฉพาะนักศึกษาปัจจุบัน และต้องเป็นบัญชีเดียวกับรหัสที่กรอก
  if (body.type !== "student" || text(body.tu_status) !== "ปกติ" || text(body.username) !== studentId || !isUniversityEmail(email)) {
    return { ok: false, reason: "not_student" };
  }
  return { ok: true, email, name: text(body.displayname_th) || text(body.displayname_en), faculty: text(body.faculty) };
}
