import Link from "next/link";
import { Card, Empty, Filters } from "@/components/list";
import { Page } from "@/components/Page";
import { requireStudent } from "@/lib/auth";
import { dayRange, param, searchIn, today } from "@/lib/format";
import { PROJECT_CATEGORIES } from "@/lib/options";

export const metadata = { title: "หาทีม · starTUp" };

type Row = { id: string; title: string; category: string; starts_on: string; ends_on: string; owner: { display_name: string }; openings: { role: string; headcount: number; accepted_count: number; closed: boolean }[] };

export default async function Projects({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { supabase } = await requireStudent();
  const query = await searchParams;
  const q = param(query, "q");
  const category = param(query, "category");
  let request = supabase
    .from("projects")
    .select("id, title, category, starts_on, ends_on, owner:profiles!owner_id(display_name), openings(role, headcount, accepted_count, closed)")
    .eq("closed", false)
    .gte("ends_on", today())
    .order("created_at", { ascending: false })
    .limit(60);
  const words = searchIn(["title", "details"], q);
  if (words) request = request.or(words);
  if (PROJECT_CATEGORIES.includes(category)) request = request.eq("category", category);
  const { data, error } = await request;
  if (error) throw new Error("load_projects_failed");
  const rows = data as unknown as Row[];

  return (
    <Page title="หาทีม">
      <Link href="/projects/new" className="btn mb-6 w-full bg-navy text-white">โพสต์ไอเดีย</Link>
      <Filters action="/projects" q={q} category={category} categories={PROJECT_CATEGORIES} placeholder="เช่น หนังสั้น" />
      {rows.length === 0 ? (
        <Empty filtered={!!(q || category)} href="/projects">ยังไม่มีโปรเจกต์ โพสต์ไอเดียของคุณเป็นคนแรกได้เลย</Empty>
      ) : (
        <ul className="flex flex-col gap-3">
          {rows.map((p) => {
            const need = p.openings.filter((o) => !o.closed && o.accepted_count < o.headcount);
            return (
              <Card
                key={p.id}
                href={`/projects/${p.id}`}
                title={p.title}
                badge={need.length ? `ขาด ${need.reduce((n, o) => n + o.headcount - o.accepted_count, 0)} คน` : undefined}
                lines={[need.length ? need.map((o) => `${o.role} ${o.headcount - o.accepted_count}`).join(", ") : "ตอนนี้ยังไม่มีตำแหน่งที่เปิดรับ", dayRange(p.starts_on, p.ends_on)]}
                tag={`${p.category} โดย ${p.owner.display_name}`}
              />
            );
          })}
        </ul>
      )}
    </Page>
  );
}
