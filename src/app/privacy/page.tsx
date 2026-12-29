import { Page } from "@/components/Page";
import { CONSENT_VERSION } from "@/lib/account";

export const metadata = { title: "นโยบายข้อมูลส่วนตัว · starTUp" };

const SECTIONS = [
  ["เก็บอะไร", "อีเมลมหาวิทยาลัย รหัสผ่าน (เก็บแบบเข้ารหัสทางเดียว) ชื่อที่แสดง คณะ คำแนะนำตัว ทักษะ ลิงก์ผลงาน ช่องทางติดต่อที่คุณกรอกเอง และวันเวลาที่คุณให้ความยินยอม"],
  ["ใช้ทำอะไร", "ยืนยันว่าเป็นนักศึกษา มธ. ให้หาทีม หางาน และยืมของกันได้ และเป็นหลักฐานเมื่อมีข้อพิพาท"],
  ["ใครเห็น", "โปรไฟล์เห็นได้เฉพาะนักศึกษาที่ยืนยันอีเมลแล้ว ช่องทางติดต่อแสดงให้อีกฝ่ายเมื่อรับเข้าทีม รับเข้าทำงาน หรือตกลงยืมกันแล้วเท่านั้น"],
  ["ลบข้อมูล", "ส่งคำขอลบบัญชีได้จากหน้าโปรไฟล์ หากยังมีการยืมหรือค่าปรับค้าง ต้องจัดการให้เสร็จก่อน"],
];

export default function Privacy() {
  return (
    <Page title="นโยบายข้อมูลส่วนตัว">
      <div className="flex flex-col gap-6">
        {SECTIONS.map(([title, text]) => (
          <section key={title}>
            <h2 className="font-display text-2xl">{title}</h2>
            <p>{text}</p>
          </section>
        ))}
        <p className="text-[15px]">ฉบับร่างสำหรับทดลองใช้ รุ่น {CONSENT_VERSION}</p>
      </div>
    </Page>
  );
}
