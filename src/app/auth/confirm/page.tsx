import Link from "next/link";
import { Submit } from "@/components/form";
import { Page } from "@/components/Page";
import { confirm } from "./actions";

export const metadata = { title: "ยืนยันอีเมล · starTUp" };

// ต้องกดปุ่มเอง เพื่อไม่ให้ระบบสแกนลิงก์ในอีเมลใช้ลิงก์ไปก่อน
export default async function Confirm({ searchParams }: { searchParams: Promise<{ token_hash?: string; failed?: string }> }) {
  const { token_hash, failed } = await searchParams;
  if (!token_hash || failed) {
    return (
      <Page title="ลิงก์นี้ใช้ไม่ได้">
        <p>ลิงก์อาจหมดอายุหรือถูกใช้ไปแล้ว ถ้ายืนยันแล้วให้เข้าสู่ระบบได้เลย ถ้ายังไม่ได้ยืนยัน ให้ขอลิงก์ใหม่</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/login" className="inline-flex min-h-12 items-center bg-forest px-6 font-semibold text-white">เข้าสู่ระบบ</Link>
          <Link href="/signup/check-email" className="inline-flex min-h-12 items-center border-2 border-ink px-6 font-semibold">ขอลิงก์ใหม่</Link>
        </div>
      </Page>
    );
  }
  return (
    <Page title="ยืนยันอีเมล">
      <form action={confirm} className="flex flex-col items-start gap-5">
        <p>กดปุ่มด้านล่างเพื่อเปิดใช้บัญชีของคุณ</p>
        <input type="hidden" name="token_hash" value={token_hash} />
        <Submit>ยืนยันอีเมลของฉัน</Submit>
      </form>
    </Page>
  );
}
