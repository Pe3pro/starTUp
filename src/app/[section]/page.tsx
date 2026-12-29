import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

// หน้าชั่วคราว: จะถูกแทนด้วยหน้าจริงในขั้นที่ 5–6
const TITLES: Record<string, string> = {
  projects: "หาทีม",
  jobs: "หางาน",
  borrow: "ยืมของ",
};

const ART: Record<string, string> = { projects: "team", jobs: "jobs", borrow: "borrow" };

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
      <main className="grid flex-1 place-content-center justify-items-center bg-ice px-5 pt-6 pb-14 text-center">
        <Image src={`/illustrations/${ART[section]}.svg`} width={640} height={300} alt="" className="h-auto w-full max-w-sm" />
        <h1 className="mt-6 font-display text-4xl leading-snug">{title}</h1>
        <p className="mt-2">หน้านี้กำลังพัฒนา ยังใช้งานไม่ได้</p>
        <Link href="/" className="btn mt-6 bg-navy text-white">กลับหน้าแรก</Link>
      </main>
      <SiteFooter />
    </>
  );
}
