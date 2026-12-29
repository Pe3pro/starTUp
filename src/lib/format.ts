/** วันที่ในเวลาไทย แบบ YYYY-MM-DD */
export const thaiDate = (at: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Bangkok" }).format(at);
export const today = () => thaiDate(new Date());

export const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);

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
