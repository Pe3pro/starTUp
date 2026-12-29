import Link from "next/link";
import { logout } from "@/app/login/actions";
import { getStudent } from "@/lib/auth";
import { Logo } from "./Logo";
import { BottomNav, TopNav } from "./MainNav";

/** จอมือถือ: โลโก้กับปุ่มเดียวด้านบน เมนูอยู่ล่างจอ / จอกว้าง: เมนูอยู่บนทั้งหมด */
export async function SiteHeader() {
  const student = await getStudent();
  return (
    <>
      <header className="gutter flex items-center justify-between gap-3 bg-white py-3">
        <Logo />
        <TopNav />
        {student ? (
          <>
            <Link href="/my" className="inline-flex min-h-11 items-center rounded-full bg-navy px-5 text-base font-semibold whitespace-nowrap text-white">รายการของฉัน</Link>
            {/* มือถือ: โปรไฟล์อยู่ในเมนูล่าง */}
            <Link href="/me" className="hidden min-h-11 items-center rounded-full px-4 font-medium hover:bg-ice md:inline-flex">โปรไฟล์</Link>
            {/* มือถือ: ปุ่มออกจากระบบอยู่ท้ายหน้าโปรไฟล์ */}
            <form action={logout} className="hidden md:block">
              <button type="submit" className="min-h-11 cursor-pointer rounded-full px-4 font-medium whitespace-nowrap hover:bg-ice">ออกจากระบบ</button>
            </form>
          </>
        ) : (
          <Link href="/login" className="inline-flex min-h-11 items-center rounded-full bg-navy px-5 text-base font-semibold text-white">เข้าสู่ระบบ</Link>
        )}
      </header>
      <BottomNav signedIn={!!student} />
    </>
  );
}
