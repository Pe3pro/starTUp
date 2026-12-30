/* eslint-disable @next/next/no-img-element -- รูปอยู่ในถังส่วนตัว ลิงก์เปลี่ยนทุกชั่วโมง */
import Link from "next/link";
import { notFound } from "next/navigation";
import { addPortfolio, removePortfolio } from "@/app/me/actions";
import { requireStudent } from "@/lib/auth";
import { getL } from "@/lib/lang";
import { photoUrls } from "@/lib/photos";
import { hasRoom, type JobRow, openJobs, openProjects, openRequests, type ProjectRow, type RequestRow, stillNeeds, stillWanted } from "@/lib/posts";
import { ActionForm } from "./ActionForm";
import { Field } from "./form";
import { Page } from "./Page";
import { PhotoInput } from "./PhotoInput";
import { JobCard, ProjectCard, RequestCard } from "./posts";
import { Avatar, Section, Tags, Verified } from "./show";

const MAX_WORKS = 12;
type Work = { id: string; title: string; photo_path: string };

/** โปรไฟล์แบบมีพอร์ต own = เจ้าของดูเอง เพิ่มผลงานและแก้ไขได้ / ไม่ดึงช่องทางติดต่อมาที่นี่ */
export async function ProfileView({ id, own, title, top, children }: { id: string; own: boolean; title: string; top?: React.ReactNode; children?: React.ReactNode }) {
  const { t } = await getL();
  const { supabase } = await requireStudent();
  const [profile, portfolio, projects, jobs, requests] = await Promise.all([
    supabase.from("profiles").select("display_name, faculty, bio, skills, portfolio_url, photo_path, looking_for, looking_note, availability").eq("id", id).maybeSingle(),
    supabase.from("portfolio_items").select("id, title, photo_path").eq("owner_id", id).order("created_at"),
    openProjects(supabase).eq("owner_id", id).limit(6),
    openJobs(supabase).eq("owner_id", id).limit(6),
    openRequests(supabase).eq("owner_id", id).limit(6),
  ]);
  if (profile.error || portfolio.error || projects.error || jobs.error || requests.error) throw new Error("load_profile_failed");
  if (!profile.data) notFound();
  const p = profile.data;
  const works = portfolio.data as Work[];
  const teams = (projects.data as unknown as ProjectRow[]).filter((x) => stillNeeds(x).length);
  const work = (jobs.data as unknown as JobRow[]).filter(hasRoom);
  const gear = (requests.data as unknown as RequestRow[]).filter(stillWanted);
  const urls = await photoUrls(supabase, [p.photo_path, ...[...works, ...teams, ...work, ...gear].map((x) => x.photo_path)]);
  const posts = teams.length + work.length + gear.length;
  const none = (text: string) => <p className="text-soft">{text}</p>;

  return (
    <Page title={title}>
      {top}
      <div className="flex flex-col gap-8 [overflow-wrap:anywhere]">
        <div className="flex items-center gap-4 border-b-2 border-ice pb-6 md:gap-6">
          <Avatar name={p.display_name} photo={urls.get(p.photo_path)} className="size-24 text-5xl md:size-32" />
          <div className="min-w-0 leading-snug">
            <p className="font-display text-2xl leading-snug font-medium md:text-3xl">{p.display_name}</p>
            <Verified />
            {p.faculty && <p className="mt-0.5 text-base text-soft">{p.faculty}</p>}
          </div>
        </div>

        {own && <Link href="/me/edit" className="btn -mt-2 w-full border-2 border-navy">{t("แก้ไขโปรไฟล์")}</Link>}
        {p.bio && <p className="whitespace-pre-line">{p.bio}</p>}

        <Section title={own ? t("ทักษะของฉัน") : t("ทักษะ")}>{p.skills.length ? <Tags items={p.skills} /> : none(t("ยังไม่ได้ใส่ทักษะ"))}</Section>

        <Section title={own ? t("ผลงานของฉัน") : t("ผลงาน")}>
          {works.length > 0 && (
            <ul className="grid grid-cols-2 gap-x-3 gap-y-5 md:gap-x-5">
              {works.map((w) => (
                <li key={w.id} className="flex flex-col">
                  <a href={urls.get(w.photo_path)} target="_blank" rel="noopener noreferrer" className="card-link block overflow-hidden rounded-3xl bg-ice">
                    <img src={urls.get(w.photo_path)} alt={w.title} loading="lazy" className="aspect-[5/4] w-full object-cover" />
                  </a>
                  <p className="mt-2 leading-snug font-semibold">{w.title}</p>
                  {own && <ActionForm action={removePortfolio.bind(null, w.id)} submit={t("ลบผลงาน")} submitClass="min-h-11 w-auto! justify-start px-0! text-base text-danger underline underline-offset-4" ask={t("ลบผลงาน {0}?", w.title)} className="flex flex-col items-start" />}
                </li>
              ))}
            </ul>
          )}
          {works.length === 0 && !own && none(t("ยังไม่ได้ใส่ผลงาน"))}
          {own && works.length < MAX_WORKS && (
            <details open={works.length === 0} className="mt-4 rounded-3xl border-2 border-dashed border-line px-5 py-3">
              <summary className="flex min-h-11 cursor-pointer items-center font-semibold">{t("เพิ่มผลงาน")}</summary>
              <ActionForm action={addPortfolio} submit={t("เพิ่มผลงาน")} className="my-3 flex flex-col gap-5">
                <PhotoInput label={t("รูปผลงาน")} />
                <Field label={t("ชื่อผลงาน")} name="title" required maxLength={80} placeholder={t("เช่น ออกแบบแบรนด์เบเกอรี่")} />
              </ActionForm>
            </details>
          )}
          {p.portfolio_url && <a href={p.portfolio_url} target="_blank" rel="noopener noreferrer nofollow" className="mt-3 inline-flex min-h-11 items-center font-semibold underline underline-offset-4">{t("ดูผลงาน: {0}", p.portfolio_url)}</a>}
        </Section>

        {(own || p.looking_for.length > 0 || p.looking_note) && (
          <Section title={t("กำลังมองหา")}>
            {p.looking_for.length > 0 && <Tags items={p.looking_for} tone="bg-pink/55" />}
            {p.looking_note && <p className="mt-3 whitespace-pre-line">{p.looking_note}</p>}
            {!p.looking_for.length && !p.looking_note && none(t("ยังไม่ได้ใส่ว่ามองหาอะไร"))}
          </Section>
        )}
        {(own || p.availability) && <Section title={t("ช่วงที่ว่าง")}>{p.availability ? <p>{p.availability}</p> : none(t("ยังไม่ได้ใส่ช่วงที่ว่าง"))}</Section>}

        {!own && posts > 0 && <a href="#posts" className="btn w-full bg-navy text-white">{t("ร่วมงานกับ {0}", p.display_name)}</a>}
        {!own && posts === 0 && <p className="rounded-2xl bg-ice/55 p-4">{t("ตอนนี้ยังไม่มีโพสต์ที่เปิดรับ")}</p>}
        {posts > 0 && (
          <div id="posts" className="scroll-mt-6">
            <Section title={t("โพสต์ที่เปิดรับ")}>
              <ul className="grid gap-4 md:grid-cols-2">
                {teams.map((x) => <ProjectCard key={x.id} p={x} photo={urls.get(x.photo_path)} />)}
                {work.map((x) => <JobCard key={x.id} j={x} photo={urls.get(x.photo_path)} />)}
                {gear.map((x) => <RequestCard key={x.id} r={x} photo={urls.get(x.photo_path)} />)}
              </ul>
            </Section>
          </div>
        )}
        {children}
      </div>
    </Page>
  );
}
