import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

// หน้าชั่วคราว: จะถูกแทนด้วยหน้าจริงในขั้นที่ 4–6
const TITLES: Record<string, string> = {
  signup: "สมัครสมาชิก",
  login: "เข้าสู่ระบบ",
  projects: "โปรเจกต์",
  jobs: "งาน",
  borrow: "ยืมของ",
  privacy: "นโยบายข้อมูลส่วนตัว",
};

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(TITLES).map((section) => ({ section }));

export async function generateMetadata({ params }: { params: Promise<{ section: string }> }): Promise<Metadata> {
  const { section } = await params;
  return { title: `${TITLES[section] ?? "ไม่พบหน้า"} · starTUp` };
}

export default async function ComingSoon({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const title = TITLES[section];
  if (!title) notFound();
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-xl px-5 py-20">
        <h1 className="font-display text-4xl leading-snug">{title}</h1>
        <p className="mt-3">หน้านี้กำลังพัฒนา ยังใช้งานไม่ได้</p>
        <Link href="/" className="mt-6 inline-flex min-h-12 items-center bg-forest px-6 font-semibold text-white">กลับหน้าแรก</Link>
      </main>
      <SiteFooter />
    </>
  );
}
