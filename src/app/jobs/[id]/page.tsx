import { notFound } from "next/navigation";
import { H2 } from "@/components/list";
import { OpeningPanel } from "@/components/OpeningPanel";
import { Page } from "@/components/Page";
import { EditPost } from "@/components/PostExtras";
import { PostView } from "@/components/show";
import { requireStudent } from "@/lib/auth";
import { isUuid, today } from "@/lib/format";
import { photoUrls } from "@/lib/photos";
import { getL, pageTitle } from "@/lib/lang";

export const generateMetadata = pageTitle("งาน");

export default async function Job({ params }: { params: Promise<{ id: string }> }) {
  const { day, payText, t } = await getL();
  const { user, supabase } = await requireStudent();
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const { data: job, error } = await supabase.from("openings").select("*, owner:profiles!owner_id(display_name, faculty, photo_path)").eq("id", id).is("project_id", null).maybeSingle();
  if (error) throw new Error("load_job_failed");
  if (!job) notFound();
  const facts = [[t("ค่าตอบแทน"), payText(job.pay)], [t("วันทำงาน"), day(job.work_on)], [t("สถานที่"), job.place], [t("รับแล้ว"), t("{0} จาก {1} คน", job.accepted_count, job.headcount)], [t("ประเภท"), t(job.category)]];

  const urls = await photoUrls(supabase, [job.photo_path, job.owner.photo_path]);

  return (
    <Page title={job.role}>
      <PostView kind="job" title={job.role} photo={urls.get(job.photo_path)} ownerId={job.owner_id} owner={job.owner} ownerPhoto={urls.get(job.owner.photo_path)} facts={facts} details={job.details} looking={job.looking_for} note={job.looking_note} />
      <section className="mt-8 rounded-3xl bg-ice/55 p-5">
        <h2 className={H2}>{job.owner_id === user.id ? t("คนที่สมัคร") : t("สนใจงานนี้")}</h2>
        <OpeningPanel opening={job} stopped={job.work_on < today()} verb="สมัคร" />
      </section>
      {job.owner_id === user.id && (
        <div className="mt-5">
          <EditPost table="openings" id={id} photo={urls.get(job.photo_path)} tags={job.looking_for} note={job.looking_note} />
        </div>
      )}
    </Page>
  );
}
