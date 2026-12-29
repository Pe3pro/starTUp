import Link from "next/link";
import { notFound } from "next/navigation";
import { Facts, H2 } from "@/components/list";
import { OpeningPanel } from "@/components/OpeningPanel";
import { Page } from "@/components/Page";
import { requireStudent } from "@/lib/auth";
import { day, isUuid, payText, today } from "@/lib/format";

export const metadata = { title: "งาน · starTUp" };

export default async function Job({ params }: { params: Promise<{ id: string }> }) {
  const { user, supabase } = await requireStudent();
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const { data: job, error } = await supabase.from("openings").select("*, owner:profiles!owner_id(display_name)").eq("id", id).is("project_id", null).maybeSingle();
  if (error) throw new Error("load_job_failed");
  if (!job) notFound();
  const facts = [["ค่าตอบแทน", payText(job.pay)], ["วันทำงาน", day(job.work_on)], ["สถานที่", job.place], ["รับแล้ว", `${job.accepted_count} จาก ${job.headcount} คน`], ["ประเภท", job.category]];

  return (
    <Page title={job.role}>
      <div className="[overflow-wrap:anywhere]">
        <p>โดย <Link href={`/profiles/${job.owner_id}`} className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">{job.owner.display_name}</Link></p>
        <Facts rows={facts} />
        <p className="mt-5 whitespace-pre-line">{job.details}</p>
      </div>
      <section className="mt-8 rounded-3xl bg-ice/55 p-5">
        <h2 className={H2}>{job.owner_id === user.id ? "คนที่สมัคร" : "สนใจงานนี้"}</h2>
        <OpeningPanel opening={job} stopped={job.work_on < today()} verb="สมัคร" />
      </section>
    </Page>
  );
}
