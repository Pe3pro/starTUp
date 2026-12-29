import { type JobRow, type ProjectRow, type RequestRow, stillNeeds } from "@/lib/posts";
import { Card } from "./list";
import { getL } from "@/lib/lang";

export async function ProjectCard({ p }: { p: ProjectRow }) {
  const { dayRange, t } = await getL();
  const need = stillNeeds(p);
  return (
    <Card
      href={`/projects/${p.id}`}
      kind={{ label: t("หาคนเข้าทีม"), tone: "bg-pink" }}
      title={p.title}
      badge={need.length ? t("ขาด {0} คน", need.reduce((n, o) => n + o.headcount - o.accepted_count, 0)) : undefined}
      lines={[need.length ? need.map((o) => `${o.role} ${o.headcount - o.accepted_count}`).join(", ") : t("ตอนนี้ยังไม่มีตำแหน่งที่เปิดรับ"), dayRange(p.starts_on, p.ends_on)]}
      tag={t("{0} โดย {1}", t(p.category), p.owner.display_name)}
    />
  );
}

export async function JobCard({ j }: { j: JobRow }) {
  const { day, payText, t } = await getL();
  return <Card href={`/jobs/${j.id}`} kind={{ label: t("หาทีมงาน"), tone: "bg-navy text-white" }} title={j.role} badge={t("รับ {0} คน", j.headcount - j.accepted_count)} lines={[<strong key="pay">{payText(j.pay)}</strong>, t("{0} ที่{1}", day(j.work_on), j.place)]} tag={t("{0} โดย {1}", t(j.category), j.owner.display_name)} />;
}

export async function RequestCard({ r }: { r: RequestRow }) {
  const { budgetText, dayRange, t } = await getL();
  return <Card href={`/borrow/${r.id}`} kind={{ label: t("หาอุปกรณ์"), tone: "bg-mint" }} title={r.title} badge={t("{0} ชิ้น", r.quantity)} lines={[<strong key="budget">{budgetText(r.budget)}</strong>, dayRange(r.starts_on, r.ends_on), r.project && t("สำหรับ {0}", r.project.title)]} tag={t("{0} โดย {1}", t(r.category), r.owner.display_name)} />;
}
