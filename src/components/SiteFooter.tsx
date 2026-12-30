import Link from "next/link";
import { Logo } from "./Logo";
import { getL } from "@/lib/lang";

export async function SiteFooter() {
  const { t } = await getL();
  return (
    // เผื่อที่ด้านล่างให้แถบเมนูมือถือ
    <footer className="gutter flex flex-wrap items-center justify-between gap-x-6 pt-3 pb-21 text-base md:py-2">
      <Logo />
      <div className="flex flex-wrap items-center gap-x-6">
        <span>{t("เข้าใช้ด้วยบัญชีนักศึกษา มธ. เท่านั้น")}</span>
        <Link href="/privacy" className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">{t("นโยบายข้อมูลส่วนตัว")}</Link>
      </div>
    </footer>
  );
}
