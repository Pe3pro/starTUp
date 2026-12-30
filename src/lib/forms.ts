import { field } from "./account";
import { today } from "./format";

const MESSAGES: Record<string, string> = {
  date_in_past: "วันที่เลือกผ่านไปแล้ว",
  penalty_outstanding: "คุณยังค้างค่าปรับอยู่ จ่ายแล้วให้เจ้าของกดยืนยันก่อน จึงยืมใหม่ได้",
  opening_full: "ตำแหน่งนี้รับครบแล้ว",
  already_changed: "รายการนี้เปลี่ยนสถานะไปแล้ว รีเฟรชหน้าแล้วดูอีกครั้ง",
  double_booked: "ของชิ้นนี้มีคนอื่นยืมในวันที่ทับกัน หรือยังไม่ได้คืน",
  photo_required: "ต้องมีรูปสภาพของก่อน",
  portfolio_full: "ใส่ผลงานได้ไม่เกิน 12 รูป ลบรูปเก่าก่อน",
  too_many_photos: "ใส่รูปได้ไม่เกิน 10 รูป",
  bad_return_date: "วันที่คืนต้องอยู่ระหว่างวันรับของกับวันนี้",
  bad_damage: "ค่าซ่อมต้องไม่เกินมูลค่าของที่ตกลงไว้",
  damage_note_required: "บอกด้วยว่าเสียหายตรงไหน",
  too_early: "แจ้งว่าไม่คืนได้เมื่อเลยกำหนด 7 วัน",
};

/** แปลงข้อผิดพลาดจากฐานข้อมูลเป็นข้อความที่คนอ่านแล้วทำต่อได้ */
export function explain(error: { message: string; code?: string }) {
  const known = MESSAGES[error.message];
  if (known) return known;
  if (error.code === "23505") return "คุณส่งไปแล้ว";
  if (error.code === "42501" || error.message === "not_allowed") return "ทำรายการนี้ไม่ได้ อาจปิดรับไปแล้ว รีเฟรชหน้าแล้วดูอีกครั้ง";
  console.error(`db: ${error.code ?? ""} ${error.message}`);
  return "บันทึกไม่สำเร็จ ลองใหม่อีกครั้ง";
}

/** จำนวนเต็มในช่วงที่กำหนด หรือ null */
export function int(form: FormData, name: string, min: number, max: number) {
  const raw = field(form, name).replaceAll(",", "");
  if (!/^\d+$/.test(raw)) return null;
  const n = Number(raw);
  return n >= min && n <= max ? n : null;
}

export function date(form: FormData, name: string) {
  const raw = field(form, name);
  return /^\d{4}-\d{2}-\d{2}$/.test(raw) && !Number.isNaN(Date.parse(raw)) ? raw : null;
}

/** ช่วงวันที่เริ่มตั้งแต่วันนี้ หรือข้อความบอกว่าผิดตรงไหน */
export function dateRange(form: FormData, from: string, to: string) {
  const starts_on = date(form, from);
  const ends_on = date(form, to);
  if (!starts_on || !ends_on) return "เลือกวันที่ให้ครบ";
  if (ends_on < starts_on) return "วันสิ้นสุดต้องไม่ก่อนวันเริ่ม";
  if (ends_on < today()) return MESSAGES.date_in_past;
  return { starts_on, ends_on };
}

/** tag ที่พิมพ์เอง คั่นด้วยจุลภาค ตัดคำซ้ำออก */
export const tags = (form: FormData, name: string) => [...new Set(field(form, name).split(",").map((s) => s.trim()).filter(Boolean))];

/** tag กับคำอธิบายว่ามองหาคนแบบไหน หรือข้อความบอกว่าผิดตรงไหน */
export function lookingFor(form: FormData) {
  const looking_for = tags(form, "looking_for");
  const looking_note = field(form, "looking_note");
  if (looking_for.length > 10 || looking_for.join(",").length > 300) return "ใส่ tag ที่มองหาได้ไม่เกิน 10 อย่าง และรวมกันไม่เกิน 300 ตัวอักษร";
  if (looking_note.length > 500) return "อธิบายคนที่มองหาได้ไม่เกิน 500 ตัวอักษร";
  return { looking_for, looking_note };
}

export const isLink = (url: string) => url === "" || (/^https?:\/\/\S+$/i.test(url) && url.length <= 500);
export const BAD_LINK = "ลิงก์ผลงานต้องขึ้นต้นด้วย http:// หรือ https://";
