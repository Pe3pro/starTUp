import Link from "next/link";
import { type JobRow, type ProjectRow, type RequestRow, stillNeeds } from "@/lib/posts";
import { getL } from "@/lib/lang";
import { Cover, KINDS, type Kind } from "./show";

const TAGS = 3;

/** โพสต์หนึ่งใบ รูปอยู่บน กดได้ทั้งใบ */
async function PostCard({ href, kind, photo, title, badge, main, sub, tags = [], tag }: { href: string; kind: Kind; photo?: string; title: string; badge?: string; main: string; sub: string; tags?: string[]; tag: string }) {
  const { t } = await getL();
  return (
    <li>
      <Link href={href} className="card-link flex h-full flex-col overflow-hidden rounded-3xl bg-ice/55 leading-normal [overflow-wrap:anywhere]">
        <Cover kind={kind} photo={photo} className="aspect-[2/1] md:aspect-[16/10]">
          <span className={`absolute top-3 left-3 rounded-full px-3 py-0.5 text-base font-semibold ring-2 ring-white ${KINDS[kind].tone}`}>{t(KINDS[kind].label)}</span>
          {badge && <span className="absolute top-3 right-3 rounded-full bg-white px-3 py-0.5 text-base font-semibold shadow-[0_1px_6px_rgb(14_40_135/0.25)]">{badge}</span>}
        </Cover>
        <span className="flex flex-1 flex-col p-4">
          <strong className="font-display text-xl leading-snug font-medium">{title}</strong>
          <span className="mt-1 font-semibold">{main}</span>
          <span>{sub}</span>
          {tags.length > 0 && (
            <span className="mt-2 flex flex-wrap gap-1.5">
              {tags.slice(0, TAGS).map((x) => <span key={x} className="rounded-full bg-pink/55 px-3 py-0.5 text-base font-medium">{x}</span>)}
              {tags.length > TAGS && <span className="px-1 py-0.5 text-base text-soft">+{tags.length - TAGS}</span>}
            </span>
          )}
          <span className="mt-auto pt-2 text-base text-soft">{tag}</span>
        </span>
      </Link>
    </li>
  );
}

export async function ProjectCard({ p, photo }: { p: ProjectRow; photo?: string }) {
  const { dayRange, t } = await getL();
  const need = stillNeeds(p);
  return (
    <PostCard
      href={`/projects/${p.id}`}
      kind="team"
      photo={photo}
      title={p.title}
      badge={need.length ? t("ขาด {0} คน", need.reduce((n, o) => n + o.headcount - o.accepted_count, 0)) : undefined}
      main={need.length ? need.map((o) => `${o.role} ${o.headcount - o.accepted_count}`).join(", ") : t("ตอนนี้ยังไม่มีตำแหน่งที่เปิดรับ")}
      sub={dayRange(p.starts_on, p.ends_on)}
      tags={p.looking_for}
      tag={t("{0} โดย {1}", t(p.category), p.owner.display_name)}
    />
  );
}

export async function JobCard({ j, photo }: { j: JobRow; photo?: string }) {
  const { day, payText, t } = await getL();
  return <PostCard href={`/jobs/${j.id}`} kind="job" photo={photo} title={j.role} badge={t("รับ {0} คน", j.headcount - j.accepted_count)} main={payText(j.pay)} sub={t("{0} ที่{1}", day(j.work_on), j.place)} tags={j.looking_for} tag={t("{0} โดย {1}", t(j.category), j.owner.display_name)} />;
}

export async function RequestCard({ r, photo }: { r: RequestRow; photo?: string }) {
  const { budgetText, dayRange, t } = await getL();
  return <PostCard href={`/borrow/${r.id}`} kind="gear" photo={photo} title={r.title} badge={t("{0} ชิ้น", r.quantity)} main={budgetText(r.budget)} sub={dayRange(r.starts_on, r.ends_on)} tag={r.project ? t("สำหรับ {0}", r.project.title) : t("{0} โดย {1}", t(r.category), r.owner.display_name)} />;
}
