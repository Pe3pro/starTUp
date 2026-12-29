// ค่าเดียวกับใน migration ฐานข้อมูลตรวจซ้ำอีกชั้นเสมอ
export const EMAIL_DOMAINS = ["dome.tu.ac.th"];
export const CONSENT_VERSION = "2026-12";
export const MIN_PASSWORD = 8;

export const isUniversityEmail = (email: string) => EMAIL_DOMAINS.includes(email.split("@")[1]?.toLowerCase() ?? "");

export const field = (form: FormData, name: string) => String(form.get(name) ?? "").trim();

export type FormState = { error?: string; ok?: string; values?: Record<string, string> };
