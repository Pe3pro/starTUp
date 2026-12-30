import Link from "next/link";
import { hasRoom, type JobRow, openJobs, openProjects, openRequests, type ProjectRow, type RequestRow, stillNeeds, stillWanted } from "@/lib/posts";
import { photoUrls } from "@/lib/photos";
import { createClient } from "@/lib/supabase/server";
import { H2 } from "./list";
import { JobCard, ProjectCard, RequestCard } from "./posts";
import { getL } from "@/lib/lang";

const SHOWN = 2;
export type Latest = { projects: ProjectRow[]; jobs: JobRow[]; requests: RequestRow[]; urls: Map<string, string> };

/** โพสต์ที่ยังเปิดรับอยู่ ใหม่สุดก่อน ใช้ได้เฉพาะคนที่ล็อกอินแล้ว / null เมื่อโหลดไม่ได้ */
export async function loadLatest(): Promise<Latest | null> {
  const supabase = await createClient();
  const [projects, jobs, requests] = await Promise.all([openProjects(supabase).limit(12), openJobs(supabase).limit(12), openRequests(supabase).limit(12)]);
  if (projects.error || jobs.error || requests.error) return null;
  const latest = {
    projects: (projects.data as unknown as ProjectRow[]).filter((p) => stillNeeds(p).length).slice(0, SHOWN),
    jobs: (jobs.data as unknown as JobRow[]).filter(hasRoom).slice(0, SHOWN),
    requests: (requests.data as unknown as RequestRow[]).filter(stillWanted).slice(0, SHOWN),
  };
  return { ...latest, urls: await photoUrls(supabase, Object.values(latest).flat().map((x) => x.photo_path)) };
}

export async function LatestPosts({ latest }: { latest: Latest }) {
  const { t } = await getL();
  const photo = (x: { photo_path: string }) => latest.urls.get(x.photo_path);
  const groups = [
    { title: t("ทีมที่ขาดคน"), href: "/join?type=team", empty: t("ยังไม่มีทีมที่เปิดรับ"), cards: latest.projects.map((p) => <ProjectCard key={p.id} p={p} photo={photo(p)} />) },
    { title: t("งานที่เปิดรับ"), href: "/join?type=job", empty: t("ยังไม่มีงานที่เปิดรับ"), cards: latest.jobs.map((j) => <JobCard key={j.id} j={j} photo={photo(j)} />) },
    { title: t("ของที่เพื่อนหาอยู่"), href: "/join?type=lend", empty: t("ยังไม่มีใครหาของ"), cards: latest.requests.map((r) => <RequestCard key={r.id} r={r} photo={photo(r)} />) },
  ];
  return (
    <div className="grid gap-9 md:grid-cols-3 md:gap-5">
      {groups.map((g) => (
        <section key={g.href}>
          <div className="mb-2 flex items-center justify-between gap-3">
            <h3 className={H2}>{g.title}</h3>
            <Link href={g.href} aria-label={t("ดู{0}ทั้งหมด", g.title)} className="inline-flex min-h-11 items-center font-semibold whitespace-nowrap underline underline-offset-4">{t("ดูทั้งหมด")}</Link>
          </div>
          {g.cards.length ? <ul className="flex flex-col gap-3">{g.cards}</ul> : <p className="rounded-3xl bg-ice/55 p-5 text-soft">{g.empty}</p>}
        </section>
      ))}
    </div>
  );
}
