import Link from "next/link";
import { notFound } from "next/navigation";
import { Facts, H2 } from "@/components/list";
import { OpeningPanel } from "@/components/OpeningPanel";
import { Page } from "@/components/Page";
import { requireStudent } from "@/lib/auth";
import { isUuid, today } from "@/lib/format";
import { getL, pageTitle } from "@/lib/lang";

export const generateMetadata = pageTitle("งาน");

export default async function Job({ params }: { params: Promise<{ id: string }> }) {
  const { day, payText, t } = await getL();
  const { user, supabase } = await requireStudent();
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const { data: job, error } = await supabase.from("openings").select("*, owner:profiles!owner_id(display_name)").eq("id", id).is("project_id", null).maybeSingle();
  if (error) throw new Error("load_job_failed");
  if (!job) notFound();
  const facts = [[t("ค่าตอบแทน"), payText(job.pay)], [t("วันทำงาน"), day(job.work_on)], [t("สถานที่"), job.place], [t("รับแล้ว"), t("{0} จาก {1} คน", job.accepted_count, job.headcount)], [t("ประเภท"), t(job.category)]];

  return (
    <Page title={job.role}>
      <div className="[overflow-wrap:anywhere]">
        <p>{t("โดย")} <Link href={`/profiles/${job.owner_id}`} className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">{job.owner.display_name}</Link></p>
        <Facts rows={facts} />
        <p className="mt-5 whitespace-pre-line">{job.details}</p>
      </div>
      <section className="mt-8 rounded-3xl bg-ice/55 p-5">
        <h2 className={H2}>{job.owner_id === user.id ? t("คนที่สมัคร") : t("สนใจงานนี้")}</h2>
        <OpeningPanel opening={job} stopped={job.work_on < today()} verb="สมัคร" />
      </section>
    </Page>
  );
}
