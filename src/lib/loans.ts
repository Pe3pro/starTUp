import type { Step } from "@/components/LoanSteps";
import { day, daysBetween, thaiDate, today } from "./format";

export type LoanState = {
  borrower_id: string;
  status: "proposed" | "agreed" | "active" | "owing" | "closed" | "cancelled";
  starts_on: string;
  ends_on: string;
  return_marked_at: string | null;
};

/** หยุดนับเมื่อคนยืมแจ้งว่าคืนแล้ว ไม่ให้ยอดเพิ่มระหว่างรอเจ้าของกดยืนยัน */
export const daysLate = (loan: LoanState) =>
  loan.status === "active" ? Math.max(daysBetween(loan.ends_on, loan.return_marked_at ? thaiDate(new Date(loan.return_marked_at)) : today()), 0) : 0;

/** บอกสถานะ และใครต้องทำอะไรต่อ จากมุมของคนที่ดูอยู่ */
export function loanNote(loan: LoanState, me: string) {
  const borrower = loan.borrower_id === me;
  switch (loan.status) {
    case "proposed":
      return borrower ? "รอเจ้าของยืนยันข้อตกลง" : "รอคุณยืนยันข้อตกลง";
    case "agreed":
      return borrower ? `ถ่ายรูปแล้วกดรับของ วันที่ ${day(loan.starts_on)}` : `นัดส่งของวันที่ ${day(loan.starts_on)}`;
    case "active": {
      if (loan.return_marked_at) return borrower ? "รอเจ้าของยืนยันว่าได้ของคืน" : "รอคุณยืนยันว่าได้ของคืน";
      const left = daysBetween(today(), loan.ends_on);
      if (left < 0) return `เลยกำหนดคืน ${-left} วัน`;
      if (left === 0) return "ครบกำหนดคืนวันนี้";
      return left === 1 ? "ครบกำหนดคืนพรุ่งนี้" : `คืนวันที่ ${day(loan.ends_on)}`;
    }
    case "owing":
      return borrower ? "ค้างค่าปรับ" : "รอรับค่าปรับ";
    case "closed":
      return "ปิดรายการแล้ว";
    case "cancelled":
      return "ยกเลิกแล้ว ไม่ได้ยืม";
  }
}

export function loanSteps(loan: LoanState): Step[] {
  const now = { proposed: 0, agreed: 1, active: 2, owing: 3, closed: 5, cancelled: -1 }[loan.status];
  return ["ยืนยันข้อตกลง", "รับของ", "คืนของ", "ค่าปรับ", "ปิดรายการ"].map((label, i) => ({
    label,
    state: i < now ? "done" : i === now ? "now" : "next",
    note: i < now ? "เสร็จแล้ว" : i === now ? (daysLate(loan) ? `เลยกำหนด ${daysLate(loan)} วัน` : "ขั้นตอนนี้") : i === 3 ? "ถ้ามี" : "รอดำเนินการ",
  }));
}
