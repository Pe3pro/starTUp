import Image from "next/image";
import Link from "next/link";
import { LoanSteps, type Step } from "@/components/LoanSteps";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

const BUTTON = "inline-flex min-h-13 items-center justify-center px-7 font-semibold";
const H2 = "mb-6 font-display text-[clamp(2.1rem,5vw,4rem)] leading-[1.3] text-balance";

const TILES = [
  { title: "หาทีม", text: "ระบุตำแหน่งและจำนวน แล้วเลือกคนจากผลงาน", cta: "โพสต์โปรเจกต์", href: "/projects", art: "team", alt: "เพื่อนร่วมทีมสามคน", bg: "bg-pink" },
  { title: "หางาน", text: "แนบลิงก์ผลงาน แล้วติดตามผลการสมัครได้", cta: "ดูงานที่เปิดรับ", href: "/jobs", art: "jobs", alt: "สเลตถ่ายหนัง", bg: "bg-tangerine" },
  { title: "ยืมของ", text: "บอกงบกับวันที่ใช้ เจ้าของเป็นฝ่ายเสนอมาเอง", cta: "โพสต์หาของ", href: "/borrow", art: "borrow", alt: "กล้องถ่ายรูป", bg: "bg-mint" },
];

// ข้อมูลตัวอย่างสำหรับหน้าแรกเท่านั้น
const SAMPLE_OPENINGS = [
  { role: "นักแสดง", detail: "รับสมัครพร้อมลิงก์ผลงาน", amount: "2 คน", cta: "สมัคร" },
  { role: "ช่างภาพ", detail: "รับสมัครพร้อมลิงก์ผลงาน", amount: "1 คน", cta: "สมัคร" },
  { role: "กล้อง", detail: "งบยืม 300 บาท", amount: "1 ตัว", cta: "เสนอให้ยืม" },
];

const SAMPLE_STEPS: Step[] = [
  { label: "ตกลงยืม", state: "done", note: "เสร็จแล้ว" },
  { label: "ถ่ายรูปตอนรับ", state: "done", note: "เสร็จแล้ว" },
  { label: "กำลังใช้", state: "done", note: "เสร็จแล้ว" },
  { label: "คืนของ", state: "now", note: "เลยกำหนด 2 วัน" },
  { label: "ปิดรายการ", state: "next", note: "รอดำเนินการ" },
];

const RULES = [
  { title: "ช่องทางติดต่อเป็นความลับ", text: "เห็นของกันเมื่อรับเข้าทีม รับเข้าทำงาน หรือตกลงยืมแล้วเท่านั้น" },
  { title: "เว็บไม่ถือเงิน", text: "ไม่เก็บมัดจำ ค่ายืมและค่าปรับโอนกันเองนอกเว็บ" },
  { title: "ค่าปรับมีเพดาน", text: "รวมทุกกรณีไม่เกินมูลค่าของที่ตกลงกันไว้" },
];

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <section className="bg-forest text-white">
          <div className="mx-auto grid max-w-[90rem] items-end sm:grid-cols-2">
            <div className="flex flex-col gap-5 self-center px-5 py-10 md:pl-14 lg:py-20">
              <h1 className="font-display text-[clamp(3.4rem,7.2vw,6.25rem)] leading-[1.2]">
                <span className="inline-block">ขาดอะไร</span> <span className="inline-block">ประกาศเลย</span>
              </h1>
              <p className="max-w-[26em] text-lg md:text-xl">หานักแสดง หาช่างภาพ หรือยืมกล้องสักตัว เพื่อนใน มธ. เห็นประกาศแล้วตอบได้ทันที</p>
              <div className="flex flex-wrap gap-3">
                <Link href="/signup" className={`${BUTTON} bg-tangerine text-ink`}>โพสต์ประกาศ</Link>
                <Link href="/projects" className={`${BUTTON} ring-2 ring-white ring-inset`}>ดูประกาศทั้งหมด</Link>
              </div>
            </div>
            <Image src="/illustrations/megaphone.svg" width={700} height={590} alt="มือถือโทรโข่งประกาศหาทีม" preload className="h-auto w-full max-w-[26rem] self-end sm:max-w-none" />
          </div>
        </section>

        <section aria-label="สิ่งที่ทำได้" className="grid md:grid-cols-3 min-[90rem]:grid-cols-[1fr_30rem_1fr]">
          {TILES.map((t) => (
            <article key={t.title} className={`flex flex-col min-[480px]:max-md:flex-row min-[90rem]:first:items-end ${t.bg}`}>
              <div className="w-full max-w-[30rem] flex-1 px-5 pt-7 pb-3 md:px-8 lg:px-10">
                <h2 className="font-display text-[clamp(2.1rem,3.6vw,3rem)] leading-[1.3]">{t.title}</h2>
                <p className="mb-2">{t.text}</p>
                <Link href={t.href} className="inline-flex min-h-11 items-center font-semibold underline">{t.cta}</Link>
              </div>
              <Image src={`/illustrations/${t.art}.svg`} width={640} height={300} alt={t.alt} className="h-auto w-full max-w-[30rem] min-[480px]:max-md:w-1/2 min-[480px]:max-md:self-end" />
            </article>
          ))}
        </section>

        <section className="gutter py-12 md:py-20">
          <h2 className={H2}>
            <span className="inline-block">หนังสั้น JC</span> <span className="inline-block">ยังขาดอีก 4</span>
          </h2>
          <ul className="border-b-2 border-ink">
            {SAMPLE_OPENINGS.map((o) => (
              <li key={o.role} className="grid items-center gap-x-6 gap-y-1 border-t-2 border-ink py-5 min-[480px]:max-md:grid-cols-[1fr_auto] md:grid-cols-[1fr_1.6fr_0.6fr_1fr] lg:grid-cols-4">
                <strong className="font-display text-[clamp(1.5rem,2.4vw,2rem)] leading-snug">{o.role}</strong>
                <span>{o.detail}</span>
                <span className="font-semibold">{o.amount}</span>
                <Link href="/signup" className="inline-flex min-h-12 items-center justify-self-start bg-forest px-6 font-semibold text-white min-[480px]:max-md:col-start-2 min-[480px]:max-md:row-span-3 min-[480px]:max-md:row-start-1">{o.cta}</Link>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[15px] text-[#48635b]">ประกาศตัวอย่าง</p>
        </section>

        <section className="gutter bg-pink py-12 md:py-20">
          <h2 className={H2}>
            <span className="inline-block">ของอยู่ขั้นไหน</span> <span className="inline-block">ดูแถบเดียวรู้</span>
          </h2>
          <LoanSteps steps={SAMPLE_STEPS} />
          <p className="mt-6 flex flex-wrap items-baseline gap-x-5 gap-y-1">
            <span>ตัวอย่าง คืนช้า 2 วัน ค่าปรับวันละ 50 บาท</span>
            <strong className="font-display text-3xl">รวม 100 บาท</strong>
          </p>
        </section>

        <section aria-label="กติกา" className="bg-forest text-white">
          <div className="mx-auto grid max-w-[90rem] md:grid-cols-3">
            {RULES.map((r) => (
              <div key={r.title} className="border-t border-white/25 px-5 py-8 md:border-t-0 md:border-l md:px-10 md:py-14 md:first:border-l-0 lg:px-14">
                <h2 className="mb-2 font-display text-2xl leading-snug">{r.title}</h2>
                <p>{r.text}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
