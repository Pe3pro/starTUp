import Link from "next/link";
import { Logo } from "./Logo";

export function SiteFooter() {
  return (
    <footer className="flex flex-wrap items-center justify-between gap-4 bg-tangerine px-5 py-7 text-ink md:px-14">
      <Logo accent="text-white" tu="text-ink" />
      <div className="flex flex-wrap items-center gap-x-6 font-semibold">
        <span>สมัครด้วยอีเมลมหาวิทยาลัย มธ. เท่านั้น</span>
        <Link href="/privacy" className="inline-flex min-h-11 items-center underline">
          นโยบายข้อมูลส่วนตัว
        </Link>
      </div>
    </footer>
  );
}
