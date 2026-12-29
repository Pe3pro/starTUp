import Form from "next/form";
import Link from "next/link";
import { INPUT, Select } from "./form";
import { getL } from "@/lib/lang";

/** หนึ่งประกาศในหน้ารวม กดได้ทั้งใบ */
export function Card({ href, title, tag, lines, badge, kind, tone = "bg-ice/55" }: { href: string; title: string; kind?: { label: string; tone: string }; tag?: string; lines: React.ReactNode[]; badge?: string; tone?: string }) {
  return (
    <li>
      <Link href={href} className={`card-link block rounded-3xl p-5 leading-normal [overflow-wrap:anywhere] ${tone}`}>
        {kind && <span className={`mb-2 inline-block rounded-full px-3 py-0.5 text-base font-semibold ${kind.tone}`}>{kind.label}</span>}
        <span className="flex items-start justify-between gap-3">
          <strong className="font-display text-xl leading-snug font-medium">{title}</strong>
          {badge && <span className="flex-none rounded-full bg-white px-3 py-0.5 text-base font-semibold">{badge}</span>}
        </span>
        {lines.filter(Boolean).map((line, i) => <span key={i} className="mt-1 block">{line}</span>)}
        {tag && <span className="mt-2 block text-base text-soft">{tag}</span>}
      </Link>
    </li>
  );
}

/** categories ว่าง = ค้นหาอย่างเดียว ไม่มีตัวกรอง */
export async function Filters({ action, type, q, category, categories, placeholder, children, open }: { action: string; type?: string; q: string; category: string; categories?: string[]; placeholder: string; children?: React.ReactNode; open?: boolean }) {
  const { t } = await getL();
  return (
    <Form action={action} className="mb-6 flex flex-col gap-3">
      {type && <input type="hidden" name="type" value={type} />}
      <div className="flex items-end gap-2">
        <label className="min-w-0 flex-1 font-semibold">
          {t("ค้นหา")}
          <input type="search" name="q" defaultValue={q} maxLength={100} placeholder={placeholder} className={INPUT} />
        </label>
        <button type="submit" className="btn min-h-14 flex-none bg-mint">{t("ค้นหา")}</button>
      </div>
      {categories && (
        <details open={open || !!category}>
          <summary className="flex min-h-11 cursor-pointer items-center font-semibold underline underline-offset-4">{t("ตัวกรอง")}</summary>
          <div className="mt-2 flex flex-col gap-4">
            <Select label={t("หมวด")} name="category" options={categories} empty={t("ทุกหมวด")} defaultValue={category} />
            {children}
          </div>
        </details>
      )}
    </Form>
  );
}

export async function Empty({ filtered, children, href }: { filtered: boolean; children: React.ReactNode; href: string }) {
  const { t } = await getL();
  return (
    <div className="rounded-3xl bg-ice/55 p-6 text-center">
      <p>{filtered ? t("ไม่เจอประกาศที่ตรงกับที่ค้นหา") : children}</p>
      {filtered && <Link href={href} className="mt-2 inline-flex min-h-11 items-center font-semibold underline underline-offset-4">{t("ดูทั้งหมด")}</Link>}
    </div>
  );
}

export const H2 = "font-display text-2xl leading-snug";

export function Facts({ rows }: { rows: string[][] }) {
  return (
    <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-5 gap-y-1.5">
      {rows.map(([k, v]) => <div key={k} className="contents"><dt className="text-soft">{k}</dt><dd className="font-semibold">{v}</dd></div>)}
    </dl>
  );
}
