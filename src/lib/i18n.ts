import { EN } from "./en.ts";

export type Lang = "th" | "en";

/** ข้อความและรูปแบบตัวเลขวันที่ของภาษาที่เลือก ข้อความไทยคือคีย์ คำแปลอยู่ใน en.ts */
export function createL(lang: Lang) {
  const en = lang === "en";
  // {0} คือค่าที่ส่งมา ส่วน {0:day|days} เลือกคำเอกพจน์หรือพหูพจน์ตามค่านั้น
  const t = (text: string, ...values: (string | number)[]) =>
    ((en && EN[text]) || text).replace(/\{(\d)(?::([^|}]*)\|([^}]*))?\}/g, (_, i, one, many) => (one === undefined ? String(values[i]) : Number(values[i]) === 1 ? one : many));
  const locale = en ? "en-GB" : "th-TH";
  const baht = (n: number) => (en ? `฿${n.toLocaleString("en-US")}` : `${n.toLocaleString("th-TH")} บาท`);
  // คอลัมน์ date ไม่มีเวลา จึงอ่านเป็น UTC ตรงๆ วันจะได้ไม่เลื่อน
  const day = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString(locale, { timeZone: "UTC", day: "numeric", month: "short", year: en ? "numeric" : "2-digit" });
  return {
    lang,
    t,
    baht,
    day,
    dayRange: (from: string, to: string) => (from === to ? day(from) : t("{0} ถึง {1}", day(from), day(to))),
    dateTime: (iso: string) => new Date(iso).toLocaleString(locale, { timeZone: "Asia/Bangkok", dateStyle: "medium", timeStyle: "short" }),
    longDate: (iso: string) => new Date(iso).toLocaleDateString(locale, { timeZone: "Asia/Bangkok", dateStyle: "long" }),
    payText: (pay: number) => (pay === 0 ? t("ไม่มีค่าจ้าง ได้ประสบการณ์หรือผลงาน") : t("จ่าย {0} ต่อคน", baht(pay))),
    budgetText: (budget: number) => (budget === 0 ? t("ขอยืมฟรี") : t("งบค่ายืม {0}", baht(budget))),
  };
}
export type L = ReturnType<typeof createL>;
