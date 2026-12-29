/** วันที่ในเวลาไทย แบบ YYYY-MM-DD */
export const thaiDate = (at: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Bangkok" }).format(at);
export const today = () => thaiDate(new Date());

export const baht = (n: number) => `${n.toLocaleString("th-TH")} บาท`;

// คอลัมน์ date ไม่มีเวลา จึงอ่านเป็น UTC ตรงๆ วันจะได้ไม่เลื่อน
export const day = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("th-TH", { timeZone: "UTC", day: "numeric", month: "short", year: "2-digit" });

export const dayRange = (from: string, to: string) => (from === to ? day(from) : `${day(from)} ถึง ${day(to)}`);

export const dateTime = (iso: string) =>
  new Date(iso).toLocaleString("th-TH", { timeZone: "Asia/Bangkok", dateStyle: "medium", timeStyle: "short" });

export const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);

export const payText = (pay: number) => (pay === 0 ? "ได้ผลงานเก็บพอร์ต ไม่มีค่าจ้าง" : `จ่าย ${baht(pay)} ต่อคน`);
export const budgetText = (budget: number) => (budget === 0 ? "ขอยืมฟรี" : `งบค่ายืม ${baht(budget)}`);

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (id: string) => UUID.test(id);

type Query = Record<string, string | string[] | undefined>;
export const param = (query: Query, name: string) => {
  const value = query[name];
  return typeof value === "string" ? value.trim().slice(0, 100) : "";
};
export const dateParam = (query: Query, name: string) => {
  const value = param(query, name);
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) ? value : "";
};

/** เงื่อนไขค้นหาหลายคอลัมน์ของ PostgREST ตัดอักขระที่มีความหมายพิเศษออก */
export const searchIn = (columns: string[], q: string) => {
  const word = q.replace(/[,()"'\\%_*:]/g, " ").trim();
  return word ? columns.map((c) => `${c}.ilike."%${word}%"`).join(",") : "";
};
