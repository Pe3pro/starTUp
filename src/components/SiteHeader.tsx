import Link from "next/link";
import { logout } from "@/app/login/actions";
import { getStudent } from "@/lib/auth";
import { Logo } from "./Logo";

const LINKS = [
  { href: "/projects", label: "โปรเจกต์" },
  { href: "/jobs", label: "งาน" },
  { href: "/borrow", label: "ยืมของ" },
];

const PRIMARY = "order-2 inline-flex min-h-11 items-center justify-self-end bg-pink px-5 font-semibold text-ink sm:order-none";

export async function SiteHeader() {
  const student = await getStudent();
  return (
    // จอมือถือเป็นสองแถวเสมอ: โลโก้กับปุ่มหลัก แล้วตามด้วยเมนู
    <header className="gutter grid grid-cols-[1fr_auto] items-center gap-x-3 border-b-2 border-white/25 bg-forest py-3 text-white max-[319px]:text-base sm:flex sm:gap-x-4">
      <Logo />
      <nav aria-label="เมนูหลัก" className="order-3 flex gap-2.5 font-medium whitespace-nowrap min-[360px]:gap-6 sm:order-none sm:ml-auto">
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href} className="inline-flex min-h-11 items-center hover:underline">
            {l.label}
          </Link>
        ))}
      </nav>
      {student ? (
        <>
          <Link href="/me" className={PRIMARY}>
            โปรไฟล์
          </Link>
          <form action={logout} className="order-4 sm:order-none">
            <button type="submit" className="min-h-11 cursor-pointer font-medium whitespace-nowrap hover:underline">ออกจากระบบ</button>
          </form>
        </>
      ) : (
        <>
          <Link href="/login" className="order-4 inline-flex min-h-11 items-center justify-self-end font-medium hover:underline sm:order-none">
            เข้าสู่ระบบ
          </Link>
          <Link href="/signup" className={PRIMARY}>
            สมัคร
          </Link>
        </>
      )}
    </header>
  );
}
