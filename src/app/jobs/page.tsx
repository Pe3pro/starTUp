import Link from "next/link";
import { Check, Field } from "@/components/form";
import { Card, Empty, Filters } from "@/components/list";
import { Page } from "@/components/Page";
import { requireStudent } from "@/lib/auth";
import { dateParam, day, param, payText, searchIn, today } from "@/lib/format";
import { JOB_CATEGORIES } from "@/lib/options";

export const metadata = { title: "หางาน · starTUp" };

type Row = { id: string; role: string; category: string; headcount: number; accepted_count: number; pay: number; work_on: string; place: string; owner: { display_name: string } };

export default async function Jobs({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { supabase } = await requireStudent();
  const query = await searchParams;
  const q = param(query, "q");
  const category = param(query, "category");
  const from = dateParam(query, "from");
  const to = dateParam(query, "to");
  const paid = param(query, "paid") === "on";
  let request = supabase
    .from("openings")
    .select("id, role, category, headcount, accepted_count, pay, work_on, place, owner:profiles!owner_id(display_name)")
    .is("project_id", null)
    .eq("closed", false)
    .gte("work_on", from > today() ? from : today())
    .order("created_at", { ascending: false })
    .limit(60);
  const words = searchIn(["role", "details", "place"], q);
  if (words) request = request.or(words);
  if (JOB_CATEGORIES.includes(category)) request = request.eq("category", category);
  if (to) request = request.lte("work_on", to);
  if (paid) request = request.gt("pay", 0);
  const { data, error } = await request;
  if (error) throw new Error("load_jobs_failed");
  const rows = (data as unknown as Row[]).filter((j) => j.accepted_count < j.headcount);
  const filtered = !!(q || category || from || to || paid);

  return (
    <Page title="หางาน">
      <Link href="/jobs/new" className="btn mb-6 w-full bg-navy text-white">โพสต์หาคน</Link>
      <Filters action="/jobs" q={q} category={category} categories={JOB_CATEGORIES} placeholder="เช่น ช่างภาพ" open={!!(from || to || paid)}>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="ทำงานตั้งแต่วันที่" name="from" type="date" defaultValue={from} />
          <Field label="ถึงวันที่" name="to" type="date" defaultValue={to} />
        </div>
        <Check name="paid" defaultChecked={paid}>เฉพาะงานที่มีค่าจ้าง</Check>
      </Filters>
      {rows.length === 0 ? (
        <Empty filtered={filtered} href="/jobs">ยังไม่มีงานที่เปิดรับ</Empty>
      ) : (
        <ul className="flex flex-col gap-3">
          {rows.map((j) => (
            <Card key={j.id} href={`/jobs/${j.id}`} title={j.role} badge={`รับ ${j.headcount - j.accepted_count} คน`} lines={[<strong key="pay">{payText(j.pay)}</strong>, `${day(j.work_on)} ที่${j.place}`]} tag={`${j.category} โดย ${j.owner.display_name}`} />
          ))}
        </ul>
      )}
    </Page>
  );
}
