import { redirect } from "next/navigation";

// รวมอยู่ในหน้าเดียวแล้ว เผื่อลิงก์เก่า
export default function Page() {
  redirect("/join?type=lend");
}
