// ค่าเดียวกับใน migration ฐานข้อมูลตรวจซ้ำอีกชั้นเสมอ
export const EMAIL_DOMAINS = ["dome.tu.ac.th"];
export const CONSENT_VERSION = "2026-12";

export const isUniversityEmail = (email: string) => EMAIL_DOMAINS.includes(email.split("@")[1]?.toLowerCase() ?? "");

/** รับรหัสนักศึกษา 10 หลัก หรือ รหัส@dome.tu.ac.th คืนเฉพาะตัวเลข */
export function parseStudentId(input: string) {
  const [id, domain, ...rest] = input.trim().toLowerCase().split("@");
  if (rest.length || (domain !== undefined && !EMAIL_DOMAINS.includes(domain))) return null;
  return /^\d{10}$/.test(id) ? id : null;
}

export const field = (form: FormData, name: string) => String(form.get(name) ?? "").trim();

export type FormState = { error?: string; ok?: string; values?: Record<string, string> };
