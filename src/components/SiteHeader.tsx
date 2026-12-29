import Link from "next/link";
import { Logo } from "./Logo";

const LINKS = [
  { href: "/projects", label: "โปรเจกต์" },
  { href: "/jobs", label: "งาน" },
  { href: "/borrow", label: "ยืมของ" },
];

export function SiteHeader() {
  return (
    <header className="flex flex-wrap items-center justify-between gap-x-4 border-b-2 border-white/25 bg-forest px-5 py-3 text-white md:px-14">
      <Logo />
      <nav aria-label="เมนูหลัก" className="order-last flex w-full gap-6 font-medium md:order-none md:ml-auto md:w-auto">
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href} className="inline-flex min-h-11 items-center hover:underline">
            {l.label}
          </Link>
        ))}
      </nav>
      <div className="flex items-center gap-4">
        <Link href="/login" className="inline-flex min-h-11 items-center font-medium hover:underline">
          เข้าสู่ระบบ
        </Link>
        <Link href="/signup" className="inline-flex min-h-11 items-center bg-pink px-5 font-semibold text-ink">
          สมัคร
        </Link>
      </div>
    </header>
  );
}
