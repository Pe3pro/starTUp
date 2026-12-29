import { Page } from "@/components/Page";
import { ResendForm } from "./ResendForm";

export const metadata = { title: "ตรวจอีเมลของคุณ · starTUp" };

export default function CheckEmail() {
  return (
    <Page title="ตรวจอีเมลของคุณ">
      <p className="mb-8">เราส่งลิงก์ยืนยันไปที่อีเมลมหาวิทยาลัยแล้ว กดลิงก์ก่อนจึงจะเข้าสู่ระบบได้ ถ้าไม่พบ ให้ดูในกล่องจดหมายขยะ</p>
      <ResendForm />
    </Page>
  );
}
