import type { Step } from "@/components/LoanSteps";
import { daysBetween, thaiDate, today } from "./format";
import type { L } from "./i18n";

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
export function loanNote(loan: LoanState, me: string, { t, day }: L) {
  const borrower = loan.borrower_id === me;
  switch (loan.status) {
    case "proposed":
      return borrower ? t("รอเจ้าของยืนยันข้อตกลง") : t("รอคุณยืนยันข้อตกลง");
    case "agreed":
      return borrower ? t("ถ่ายรูปแล้วกดรับของ วันที่ {0}", day(loan.starts_on)) : t("นัดส่งของวันที่ {0}", day(loan.starts_on));
    case "active": {
      if (loan.return_marked_at) return borrower ? t("รอเจ้าของยืนยันว่าได้ของคืน") : t("รอคุณยืนยันว่าได้ของคืน");
      const left = daysBetween(today(), loan.ends_on);
      if (left < 0) return t("เลยกำหนดคืน {0} วัน", -left);
      if (left === 0) return t("ครบกำหนดคืนวันนี้");
      return left === 1 ? t("ครบกำหนดคืนพรุ่งนี้") : t("คืนวันที่ {0}", day(loan.ends_on));
    }
    case "owing":
      return borrower ? t("ค้างค่าปรับ") : t("รอรับค่าปรับ");
    case "closed":
      return t("ปิดรายการแล้ว");
    case "cancelled":
      return t("ยกเลิกแล้ว ไม่ได้ยืม");
  }
}

export function loanSteps(loan: LoanState, { t }: L): Step[] {
  const now = { proposed: 0, agreed: 1, active: 2, owing: 3, closed: 5, cancelled: -1 }[loan.status];
  return [t("ยืนยันข้อตกลง"), t("รับของ"), t("คืนของ"), t("ค่าปรับ"), t("ปิดรายการ")].map((label, i) => ({
    label,
    state: i < now ? "done" : i === now ? "now" : "next",
    note: i < now ? t("เสร็จแล้ว") : i === now ? (daysLate(loan) ? t("เลยกำหนด {0} วัน", daysLate(loan)) : t("ขั้นตอนนี้")) : i === 3 ? t("ถ้ามี") : t("รอดำเนินการ"),
  }));
}
