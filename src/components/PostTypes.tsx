import Link from "next/link";
import { getL } from "@/lib/lang";

const TYPES = [
  { key: "team", label: "ทีม", href: "/projects/new", hint: "หาคนมาแข่งหรือทำโปรเจกต์ด้วยกัน" },
  { key: "crew", label: "ทีมงาน", href: "/jobs/new", hint: "หาคนมาช่วยงาน เช่น นักแสดง สตาฟ ช่างกล้อง" },
  { key: "gear", label: "อุปกรณ์", href: "/borrow/new", hint: "ขอยืมพร็อพ กล้อง ชุด หรือของอื่น" },
];

/** เลือกว่ากำลังหาอะไร แต่ละแบบมีฟอร์มของตัวเอง */
export async function PostTypes({ current }: { current: string }) {
  const { t } = await getL();
  return (
    <nav aria-label={t("ประเภทที่กำลังหา")} className="mb-7">
      <ul className="grid grid-cols-3 gap-2">
        {TYPES.map((type) => (
          <li key={type.key}>
            <Link href={type.href} replace scroll={false} aria-current={type.key === current ? "page" : undefined} className="grid min-h-12 place-items-center rounded-full bg-ice font-semibold transition-colors hover:bg-pink/45 aria-[current=page]:bg-pink">{t(type.label)}</Link>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-center text-base leading-normal text-soft">{t(TYPES.find((type) => type.key === current)?.hint ?? "")}</p>
    </nav>
  );
}
