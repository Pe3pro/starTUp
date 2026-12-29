import Link from "next/link";
import { Field } from "@/components/form";
import { Card, Empty, Filters } from "@/components/list";
import { Page } from "@/components/Page";
import { requireStudent } from "@/lib/auth";
import { budgetText, dateParam, dayRange, param, searchIn, today } from "@/lib/format";
import { GEAR_CATEGORIES } from "@/lib/options";

export const metadata = { title: "ยืมของ · starTUp" };

type Row = { id: string; title: string; category: string; quantity: number; starts_on: string; ends_on: string; budget: number; owner: { display_name: string }; project: { title: string; closed: boolean } | null };

export default async function Borrow({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { supabase } = await requireStudent();
  const query = await searchParams;
  const q = param(query, "q");
  const category = param(query, "category");
  const from = dateParam(query, "from");
  const to = dateParam(query, "to");
  const budget = /^\d{1,7}$/.test(param(query, "budget")) ? Number(param(query, "budget")) : 0;
  let request = supabase
    .from("gear_requests")
    .select("id, title, category, quantity, starts_on, ends_on, budget, owner:profiles!owner_id(display_name), project:projects(title, closed)")
    .eq("status", "open")
    .gte("starts_on", from > today() ? from : today())
    .order("created_at", { ascending: false })
    .limit(60);
  const words = searchIn(["title", "details"], q);
  if (words) request = request.or(words);
  if (GEAR_CATEGORIES.includes(category)) request = request.eq("category", category);
  if (to) request = request.lte("ends_on", to);
  if (budget) request = request.gte("budget", budget);
  const { data, error } = await request;
  if (error) throw new Error("load_requests_failed");
  const rows = (data as unknown as Row[]).filter((r) => !r.project?.closed);

  return (
    <Page title="ยืมของ">
      <p className="mb-4">มีของที่เพื่อนกำลังหาอยู่ไหม กดเข้าไปเสนอให้ยืมได้เลย</p>
      <Link href="/borrow/new" className="btn mb-6 w-full bg-navy text-white">โพสต์หาของ</Link>
      <Filters action="/borrow" q={q} category={category} categories={GEAR_CATEGORIES} placeholder="เช่น กล้อง" open={!!(from || to || budget)}>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="ใช้ตั้งแต่วันที่" name="from" type="date" defaultValue={from} />
          <Field label="ถึงวันที่" name="to" type="date" defaultValue={to} />
        </div>
        <Field label="งบอย่างน้อย (บาท)" name="budget" type="number" inputMode="numeric" min={0} max={1000000} defaultValue={budget || ""} />
      </Filters>
      {rows.length === 0 ? (
        <Empty filtered={!!(q || category || from || to || budget)} href="/borrow">ยังไม่มีใครหาของ</Empty>
      ) : (
        <ul className="flex flex-col gap-3">
          {rows.map((r) => (
            <Card key={r.id} href={`/borrow/${r.id}`} title={r.title} badge={`${r.quantity} ชิ้น`} lines={[<strong key="budget">{budgetText(r.budget)}</strong>, dayRange(r.starts_on, r.ends_on), r.project && `สำหรับ ${r.project.title}`]} tag={`${r.category} โดย ${r.owner.display_name}`} />
          ))}
        </ul>
      )}
    </Page>
  );
}
