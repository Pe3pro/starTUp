import Image from "next/image";
import Link from "next/link";
import { Announcer } from "@/components/Announcer";
import { Icon, type IconName } from "@/components/icons";
import { LatestPosts, loadLatest } from "@/components/LatestPosts";
import { LoanSteps, type Step } from "@/components/LoanSteps";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { getStudent } from "@/lib/auth";
import { getL } from "@/lib/lang";

const H2 = "font-display text-[clamp(1.9rem,4.4vw,3rem)] leading-[1.35] text-balance";

// ฝั่งคนเข้าร่วมจากโพสต์ของเพื่อน ส่วนฝั่งคนโพสต์หาอยู่ใน Announcer
// มือถือ: เข้าทีมเต็มแถว อีกสองอย่างอยู่คู่กัน / กดได้ทั้งใบ
const TILES = [
  { title: "เข้าทีม", text: "ดูทีมที่ยังขาดคน แล้วกดขอจอย", cta: "ดูทีม", href: "/join?type=team", art: "team", alt: "เพื่อนร่วมทีมสามคน", tone: "bg-pink max-md:col-span-2", pill: "bg-white text-ink" },
  { title: "หางาน", text: "งานสตาฟ งานจ้าง หรือเก็บพอร์ต", cta: "ดูงาน", href: "/join?type=job", art: "jobs", alt: "สเลตถ่ายหนัง", tone: "bg-navy text-white", pill: "bg-mint text-ink" },
  { title: "ให้ยืมของ", text: "ดูว่าใครหาของที่คุณมี", cta: "ดูของที่หา", href: "/join?type=lend", art: "borrow", alt: "กล้องถ่ายรูป", tone: "bg-ice", pill: "bg-navy text-white" },
];

// ข้อมูลตัวอย่างสำหรับหน้าแรกเท่านั้น
const SAMPLE_OPENINGS = [
  { role: "คนพรีเซนต์", detail: "พูดหน้าเวทีได้", count: 2, unit: "คน", cta: "ขอจอย", href: "/join?type=team" },
  { role: "คนทำสไลด์", detail: "ใช้ Canva หรือ Figma", count: 1, unit: "คน", cta: "ขอจอย", href: "/join?type=team" },
  { role: "กล้อง", detail: "งบยืม 300 บาท", count: 1, unit: "ตัว", cta: "เสนอให้ยืม", href: "/join?type=lend" },
];

const SAMPLE_STEPS: Step[] = [
  { label: "ตกลงยืม", state: "done", note: "เสร็จแล้ว" },
  { label: "ถ่ายรูปตอนรับ", state: "done", note: "เสร็จแล้ว" },
  { label: "กำลังใช้", state: "done", note: "เสร็จแล้ว" },
  { label: "คืนของ", state: "now", note: "เลยกำหนด 2 วัน" },
  { label: "ปิดรายการ", state: "next", note: "รอดำเนินการ" },
];

const RULES: { icon: IconName; title: string; text: string }[] = [
  { icon: "lock", title: "ช่องทางติดต่อเป็นความลับ", text: "เห็นของกันเมื่อรับเข้าทีม รับเข้าทำงาน หรือตกลงยืมแล้วเท่านั้น" },
  { icon: "transfer", title: "เว็บไม่ถือเงิน", text: "ไม่เก็บมัดจำ ค่ายืมและค่าปรับโอนกันเองนอกเว็บ" },
  { icon: "cap", title: "ค่าปรับมีเพดาน", text: "รวมทุกกรณีไม่เกินมูลค่าของที่ตกลงกันไว้" },
];

export default async function Home() {
  const { lang, t } = await getL();
  const latest = (await getStudent()) && (await loadLatest());
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        {/* ทับขอบกัน 1px และให้ก้นพื้นเป็นสีขาว กันเส้นบางๆ โผล่ตอนซูมจอ */}
        <section className="relative -mt-px overflow-hidden bg-[linear-gradient(to_top,#fff_4rem,var(--color-mint)_4rem)] pt-px">
          <Announcer>
            {/* หัวข้ออังกฤษยาวกว่า ตัวจึงเล็กลงให้พอดีจอ */}
            <h1 className={`font-display leading-[1.2] font-semibold ${lang === "en" ? "text-[clamp(2.4rem,11.6vw,3.5rem)] md:text-[clamp(2.6rem,4.4vw,4rem)]" : "text-[clamp(3rem,14.5vw,4rem)] md:text-[clamp(3.5rem,6.6vw,5.5rem)]"}`}>
              <span className="inline-block">{t("ขาดอะไร")}</span> <span className="inline-block text-balance">{t("ประกาศเลย")}</span>
            </h1>
            <p className="mt-2 max-w-[26em] leading-normal md:mt-4 md:text-xl">{t("หาคน หางาน ยืมของ จากเพื่อนใน มธ.")}</p>
          </Announcer>
        </section>

        <section aria-labelledby="join" className="gutter pt-14 md:pt-20">
          <h2 id="join" className="font-display text-2xl leading-snug md:text-center md:text-3xl">{t("ฉันอยากเข้าร่วม")}</h2>
          <p className="mb-4 leading-normal text-soft md:mb-7 md:text-center">{t("เลือกจากโพสต์ของเพื่อนใน มธ.")}</p>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5">
          {TILES.map((tile) => (
            <Link key={tile.title} href={tile.href} className={`group card-link flex flex-col overflow-hidden rounded-[1.75rem] ${tile.tone}`}>
              <span className="flex flex-1 flex-col items-start px-4 pt-4 md:px-7 md:pt-7">
                <span className="font-display text-3xl leading-snug md:text-4xl md:leading-snug">{t(tile.title)}</span>
                <span className="mb-3 flex-1 text-base leading-normal text-balance md:text-lg">{t(tile.text)}</span>
                <span className={`inline-flex min-h-10 items-center rounded-full px-4 text-base font-semibold ${tile.pill}`}>{t(tile.cta)}</span>
              </span>
              <Image src={`/illustrations/${tile.art}.svg`} width={640} height={300} alt={t(tile.alt)} className="mx-auto mt-3 h-auto w-full max-w-96 origin-bottom transition-[scale] duration-300 ease-out group-hover:scale-107" />
            </Link>
          ))}
          </div>
        </section>

        {/* ล็อกอินแล้วเห็นโพสต์จริง ยังไม่ล็อกอินเห็นตัวอย่าง */}
        {latest ? (
          <section className="gutter pt-14 md:pt-24">
            <h2 className={`mb-5 md:mb-8 ${H2}`}>{t("โพสต์ล่าสุด")}</h2>
            <LatestPosts latest={latest} />
          </section>
        ) : (
          <section className="gutter grid gap-5 pt-14 md:grid-cols-[2fr_3fr] md:items-center md:gap-12 md:pt-24">
            <div>
              <h2 className={H2}>
                <span className="inline-block">{t("ทีมแข่งแผนธุรกิจ")}</span> <span className="inline-block">{t("ยังขาดอีก 4")}</span>
              </h2>
              <p className="mt-1 text-soft">{t("ประกาศตัวอย่าง")}</p>
            </div>
            <ul className="flex flex-col gap-2.5">
              {SAMPLE_OPENINGS.map((o) => (
                <li key={o.role} className="flex items-center gap-3 rounded-full bg-ice/55 p-2 md:gap-4">
                  <span className="grid size-14 flex-none place-content-center rounded-full bg-white text-center leading-none">
                    <strong className="font-display text-2xl leading-none">{o.count}</strong>
                    <span className="text-sm leading-tight">{t(o.unit)}</span>
                  </span>
                  <span className="min-w-0 flex-1 leading-snug">
                    <strong className="block text-lg md:text-xl">{t(o.role)}</strong>
                    <span className="block text-[15px] text-soft md:text-base">{t(o.detail)}</span>
                  </span>
                  <Link href={o.href} className="btn bg-navy px-4 text-base whitespace-nowrap text-white md:px-6">{t(o.cta)}</Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="gutter pt-14 md:pt-24">
          <h2 className={H2}>
            <span className="inline-block">{t("ของอยู่ขั้นไหน")}</span> <span className="inline-block">{t("ดูแถบเดียวรู้")}</span>
          </h2>
          <div className="mt-6 md:mt-10">
            <LoanSteps steps={SAMPLE_STEPS.map((s) => ({ ...s, label: t(s.label), note: t(s.note) }))} />
          </div>
          <p className="mt-6 flex flex-wrap items-baseline justify-between gap-x-5 rounded-3xl bg-pink/40 px-5 py-4 md:mt-10 md:justify-start">
            <span>{t("ตัวอย่าง คืนช้า 2 วัน ค่าปรับวันละ 50 บาท")}</span>
            <strong className="font-display font-medium text-2xl md:text-3xl">{t("รวม 100 บาท")}</strong>
          </p>
        </section>

        <section aria-label={t("กติกา")} className="mt-14 rounded-t-[2.5rem] bg-navy text-white md:mt-24 md:rounded-t-[3.5rem]">
          <ul className="gutter grid gap-7 py-10 md:grid-cols-3 md:gap-10 md:py-16">
            {RULES.map((r) => (
              <li key={r.title} className="flex gap-4 md:flex-col">
                <span className="grid size-12 flex-none place-items-center rounded-full bg-mint text-ink">
                  <Icon name={r.icon} />
                </span>
                <div>
                  <h2 className="font-display text-xl leading-snug md:text-2xl">{t(r.title)}</h2>
                  <p className="mt-1 leading-normal text-balance">{t(r.text)}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
