import Link from "next/link";
import { getL } from "@/lib/lang";

export default async function NotFound() {
  const { t } = await getL();
  return (
    <main className="grid flex-1 place-content-center justify-items-center bg-ice px-5 py-16 text-center">
      <h1 className="font-display text-3xl leading-snug md:text-4xl">{t("ไม่พบหน้านี้")}</h1>
      <p className="mt-3">{t("ลิงก์อาจพิมพ์ผิด หรือหน้าถูกลบแล้ว")}</p>
      <Link href="/" className="btn mt-6 bg-navy text-white">{t("กลับหน้าแรก")}</Link>
    </main>
  );
}
