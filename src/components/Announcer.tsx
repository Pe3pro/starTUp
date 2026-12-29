"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useL } from "@/components/Lang";

// ประกาศตัวอย่างสำหรับหน้าแรกเท่านั้น
const NEEDS = [
  { name: "ทีมแข่งขัน", from: "แข่งแผนธุรกิจ", says: "ขาดคนร่วมทีม", amount: "2 คน", detail: "คนทำสไลด์กับคนพรีเซนต์", cta: "ประกาศหาทีม", href: "/projects/new?category=แข่งขัน" },
  { name: "ทีมงาน", from: "งานเปิดโลกชมรม", says: "ขาดทีมงาน", amount: "5 คน", detail: "นักแสดง สตาฟ หรือช่างกล้อง", cta: "ประกาศหาทีมงาน", href: "/jobs/new" },
  { name: "อุปกรณ์", from: "งานรับน้อง", says: "ขอยืมลำโพง", amount: "2 ตัว", detail: "พร็อพ กล้อง ชุด หรือของอื่น", cta: "ประกาศหาอุปกรณ์", href: "/borrow/new" },
];

/** เลือกว่าขาดอะไร แล้วโทรโข่งประกาศให้ดูเป็นตัวอย่าง
    ทุกจอเรียงเหมือนกัน: หัวข้อกับโทรโข่งบนพื้นเขียว แล้วแผ่นขาวที่มีปุ่มเลือก (มือถือขอบโค้ง จอกว้างขอบตรง) */
export function Announcer({ children }: { children: React.ReactNode }) {
  const { t } = useL();
  const [picked, setPicked] = useState(0);
  const [picks, setPicks] = useState(0);
  const shout = picks === 0 ? "" : picks % 2 ? "animate-shout-a" : "animate-shout-b";
  const need = NEEDS[picked];
  return (
    <>
      <div className="mx-auto max-w-6xl md:grid md:grid-cols-2 md:gap-x-6">
        <div className="px-5 pt-3 md:self-center md:py-10 md:pr-0 md:pl-10 min-[78rem]:pl-0">{children}</div>

        <div className="mt-3 flex items-end md:mt-0 md:pt-6">
          {/* แยกรูปกัน ปรับอันหนึ่งไม่กระทบอีกอัน
              มือถือ: แขนเสื้อยาวลงไปหลังแผ่นขาว (margin ล่างติดลบ) / จอกว้าง: วางพอดีขอบล่างของพื้นเขียว */}
          <Image src="/illustrations/megaphone-mobile.svg" width={539} height={560} loading="eager" alt={t("มือถือโทรโข่ง")} className={`${shout} -mb-[8.5%] h-auto origin-bottom-left w-[46%] max-w-72 flex-none md:hidden`} />
          <Image src="/illustrations/megaphone-desktop.svg" width={539} height={460} loading="eager" alt={t("มือถือโทรโข่ง")} className={`${shout} -mr-[8%] -mb-px hidden h-auto origin-bottom-left w-[56%] flex-none md:block lg:w-[68%]`} />
          <div aria-live="polite" className="relative mr-5 mb-6 max-w-64 min-w-0 flex-1 self-start md:max-lg:mb-32 md:max-lg:self-end">
            <div key={need.name} className="origin-bottom-left animate-pop rounded-3xl rounded-bl-md bg-white p-4 leading-snug lg:p-5">
              <p className="text-base text-soft">{t(need.from)}</p>
              <p className="my-1 font-display text-[clamp(1.1rem,5.8vw,1.5rem)] leading-snug lg:text-2xl xl:text-[1.7rem]">
                <span className="block whitespace-nowrap">{t(need.says)}</span> {t(need.amount)}
              </p>
              <p className="text-base leading-snug text-balance">{t(need.detail)}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="relative rounded-t-[2rem] bg-white px-5 pt-5 md:rounded-none md:pt-9">
        <div className="mx-auto max-w-2xl">
          <fieldset>
            <legend className="mb-3 font-display text-2xl leading-snug md:mb-4 md:w-full md:text-center md:text-3xl">{t("ฉันกำลังหา")}</legend>
            <div className="grid grid-cols-3 gap-2 md:gap-3">
              {NEEDS.map((n, i) => (
                <label key={n.name} className="grid min-h-12 cursor-pointer place-items-center rounded-full bg-ice px-1 text-base font-semibold whitespace-nowrap transition-colors hover:bg-pink/45 has-checked:bg-pink has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-navy md:text-lg">
                  <input type="radio" name="need" checked={i === picked} onChange={() => { setPicked(i); setPicks(picks + 1); }} className="sr-only" />
                  {t(n.name)}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="mt-4 flex flex-col gap-1">
            <Link href={need.href} className="btn bg-navy text-white">{t(need.cta)}</Link>
            <p className="mt-2 text-center text-base leading-normal text-soft">{t("โพสต์แล้วเพื่อนจะเห็นในหน้า “ฉันอยากเข้าร่วม”")}</p>
          </div>
        </div>
      </div>
    </>
  );
}
