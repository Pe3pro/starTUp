/* eslint-disable @next/next/no-img-element -- รูปอยู่ในถังส่วนตัว ลิงก์เปลี่ยนทุกชั่วโมง */
import Image from "next/image";
import Link from "next/link";
import { getL } from "@/lib/lang";
import { H2 } from "./list";
import { Icon } from "./icons";

/** สามแบบของโพสต์: ป้าย สี และภาพที่ใช้เมื่อเจ้าของไม่ได้ใส่รูป */
export const KINDS = {
  team: { label: "หาคนเข้าทีม", tone: "bg-pink", cover: "bg-pink", art: "team" },
  job: { label: "หาทีมงาน", tone: "bg-navy text-white", cover: "bg-navy", art: "jobs" },
  gear: { label: "หาอุปกรณ์", tone: "bg-mint", cover: "bg-ice", art: "borrow" },
} as const;
export type Kind = keyof typeof KINDS;

/** รูปปกของโพสต์ ถ้าไม่มีรูปใช้ภาพวาดตามประเภท */
export function Cover({ kind, photo, alt = "", className = "", children }: { kind: Kind; photo?: string; alt?: string; className?: string; children?: React.ReactNode }) {
  const k = KINDS[kind];
  return (
    <span className={`relative block overflow-hidden ${photo ? "bg-ice" : k.cover} ${className}`}>
      {photo ? (
        <img src={photo} alt={alt} loading="lazy" className="absolute inset-0 size-full object-cover" />
      ) : (
        <Image src={`/illustrations/${k.art}.svg`} width={640} height={300} alt="" className="absolute inset-x-0 bottom-0 mx-auto h-[82%] w-auto max-w-none" />
      )}
      {children}
    </span>
  );
}

export function Avatar({ name, photo, className = "size-14 text-2xl" }: { name: string; photo?: string; className?: string }) {
  return photo ? (
    <img src={photo} alt="" className={`flex-none rounded-2xl bg-ice object-cover ${className}`} />
  ) : (
    <span aria-hidden="true" className={`grid flex-none place-items-center rounded-2xl bg-mint font-display ${className}`}>{name.trim().match(/[\p{L}\p{N}]/u)?.[0].toUpperCase() ?? "?"}</span>
  );
}

export async function Verified() {
  const { t } = await getL();
  return <span className="flex items-center gap-1.5 text-base font-semibold text-[#08704f]"><Icon name="check" className="size-4 stroke-3" />{t("ยืนยันตัวตนกับ มธ. แล้ว")}</span>;
}

/** เจ้าของโพสต์ กดไปดูโปรไฟล์ได้ทั้งแถว */
export async function OwnerRow({ id, owner, photo }: { id: string; owner: { display_name: string; faculty?: string }; photo?: string }) {
  return (
    <Link href={`/profiles/${id}`} className="card-link flex items-center gap-4 rounded-3xl bg-ice/55 p-3 leading-snug [overflow-wrap:anywhere]">
      <Avatar name={owner.display_name} photo={photo} />
      <span className="min-w-0">
        <strong className="block font-display text-xl font-medium">{owner.display_name}</strong>
        <Verified />
        {owner.faculty && <span className="block text-base text-soft">{owner.faculty}</span>}
      </span>
    </Link>
  );
}

export function Tags({ items, tone = "bg-mint", label }: { items: string[]; tone?: string; label?: string }) {
  return (
    <ul aria-label={label} className="flex flex-wrap gap-2">
      {items.map((s) => <li key={s} className={`rounded-full px-4 py-1 leading-snug font-medium [overflow-wrap:anywhere] ${tone}`}>{s}</li>)}
    </ul>
  );
}

export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className={`mb-3 ${H2}`}>{title}</h2>
      {children}
    </section>
  );
}

/** ข้อมูลสำคัญเป็นช่องๆ อ่านผ่านๆ ได้เร็ว */
export function Tiles({ rows }: { rows: string[][] }) {
  return (
    <dl className="grid grid-cols-2 gap-2 md:gap-3">
      {rows.map(([k, v]) => (
        <div key={k} className="rounded-2xl bg-ice/55 px-4 py-3 leading-snug [overflow-wrap:anywhere] last:odd:col-span-2">
          <dt className="text-base text-soft">{k}</dt>
          <dd className="font-semibold">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

/** ส่วนบนของหน้ารายละเอียดโพสต์ ใช้ร่วมกันทั้งสามแบบ */
export async function PostView({ kind, title, photo, ownerId, owner, ownerPhoto, facts, details, looking = [], note, notice, children }: { kind: Kind; title: string; photo?: string; ownerId: string; owner: { display_name: string; faculty?: string }; ownerPhoto?: string; facts: string[][]; details: string; looking?: string[]; note?: string; notice?: string; children?: React.ReactNode }) {
  const { t } = await getL();
  return (
    <div className="flex flex-col gap-7">
      <Cover kind={kind} photo={photo} alt={t("รูป{0}", title)} className="-mx-1 aspect-[16/10] rounded-3xl md:mx-0">
        <span className={`absolute top-3 left-3 rounded-full px-4 py-1 font-semibold ring-2 ring-white ${KINDS[kind].tone}`}>{t(KINDS[kind].label)}</span>
      </Cover>
      {notice && <p className="rounded-2xl bg-pink/40 px-4 py-3 font-semibold">{notice}</p>}
      <OwnerRow id={ownerId} owner={owner} photo={ownerPhoto} />
      <Tiles rows={facts} />
      {children}
      {details && <Section title={t("รายละเอียด")}><p className="whitespace-pre-line [overflow-wrap:anywhere]">{details}</p></Section>}
      {(looking.length > 0 || note) && (
        <Section title={t("กำลังมองหา")}>
          {looking.length > 0 && <Tags items={looking} tone="bg-pink/55" />}
          {note && <p className="mt-3 whitespace-pre-line [overflow-wrap:anywhere]">{note}</p>}
        </Section>
      )}
    </div>
  );
}
