import Link from "next/link";
import { Check, Field } from "@/components/form";
import { Empty, Filters } from "@/components/list";
import { Page } from "@/components/Page";
import { JobCard, ProjectCard, RequestCard } from "@/components/posts";
import { requireStudent } from "@/lib/auth";
import { photoUrls } from "@/lib/photos";
import { dateParam, param, searchIn } from "@/lib/format";
import { GEAR_CATEGORIES, JOB_CATEGORIES, PROJECT_CATEGORIES } from "@/lib/options";
import { hasRoom, type JobRow, openJobs, openProjects, openRequests, type ProjectRow, type RequestRow, stillNeeds, stillWanted } from "@/lib/posts";
import { getL, pageTitle } from "@/lib/lang";

export const generateMetadata = pageTitle("ฉันอยากเข้าร่วม");

const LIMIT = 60;
const TYPES = [
  { key: "", label: "ทั้งหมด", categories: undefined, placeholder: "เช่น แข่งแผนธุรกิจ", empty: "ยังไม่มีโพสต์ที่เปิดรับ" },
  { key: "team", label: "เข้าทีม", categories: PROJECT_CATEGORIES, placeholder: "เช่น แข่งแผนธุรกิจ", empty: "ยังไม่มีทีมที่เปิดรับ" },
  { key: "job", label: "หางาน", categories: JOB_CATEGORIES, placeholder: "เช่น สตาฟ", empty: "ยังไม่มีงานที่เปิดรับ" },
  { key: "lend", label: "ให้ยืมของ", categories: GEAR_CATEGORIES, placeholder: "เช่น ลำโพง", empty: "ยังไม่มีใครหาของ" },
];

export default async function Join({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { t } = await getL();
  const { supabase } = await requireStudent();
  const query = await searchParams;
  const type = TYPES.find((x) => x.key === param(query, "type")) ?? TYPES[0];
  const show = (key: string) => !type.key || type.key === key;
  const q = param(query, "q");
  // ตัวกรองใช้ได้เมื่อเลือกประเภทแล้วเท่านั้น
  const category = type.categories?.includes(param(query, "category")) ? param(query, "category") : "";
  const dated = type.key === "job" || type.key === "lend";
  const from = dated ? dateParam(query, "from") : "";
  const to = dated ? dateParam(query, "to") : "";
  const paid = type.key === "job" && param(query, "paid") === "on";
  const budget = type.key === "lend" && /^\d{1,7}$/.test(param(query, "budget")) ? Number(param(query, "budget")) : 0;

  let projects = openProjects(supabase);
  let jobs = openJobs(supabase);
  let requests = openRequests(supabase);
  const titled = searchIn(["title", "details"], q);
  if (titled) {
    projects = projects.or(titled);
    jobs = jobs.or(searchIn(["role", "details", "place"], q));
    requests = requests.or(titled);
  }
  if (category) {
    projects = projects.eq("category", category);
    jobs = jobs.eq("category", category);
    requests = requests.eq("category", category);
  }
  if (from) {
    jobs = jobs.gte("work_on", from);
    requests = requests.gte("starts_on", from);
  }
  if (to) {
    jobs = jobs.lte("work_on", to);
    requests = requests.lte("ends_on", to);
  }
  if (paid) jobs = jobs.gt("pay", 0);
  if (budget) requests = requests.gte("budget", budget);

  const none = { data: [], error: null };
  const [p, j, r] = await Promise.all([show("team") ? projects.limit(LIMIT) : none, show("job") ? jobs.limit(LIMIT) : none, show("lend") ? requests.limit(LIMIT) : none]);
  if (p.error || j.error || r.error) throw new Error("load_posts_failed");
  const projectRows = (p.data as unknown as ProjectRow[]).filter((x) => stillNeeds(x).length);
  const jobRows = (j.data as unknown as JobRow[]).filter(hasRoom);
  const requestRows = (r.data as unknown as RequestRow[]).filter(stillWanted);
  const urls = await photoUrls(supabase, [...projectRows, ...jobRows, ...requestRows].map((x) => x.photo_path));
  const cards = [
    ...projectRows.map((x) => ({ at: x.created_at, card: <ProjectCard key={x.id} p={x} photo={urls.get(x.photo_path)} /> })),
    ...jobRows.map((x) => ({ at: x.created_at, card: <JobCard key={x.id} j={x} photo={urls.get(x.photo_path)} /> })),
    ...requestRows.map((x) => ({ at: x.created_at, card: <RequestCard key={x.id} r={x} photo={urls.get(x.photo_path)} /> })),
  ].sort((a, b) => Date.parse(b.at) - Date.parse(a.at));

  const link = (key: string, word: string) => {
    const params = new URLSearchParams({ ...(key && { type: key }), ...(word && { q: word }) }).toString();
    return params ? `/join?${params}` : "/join";
  };

  return (
    <Page title={t("ฉันอยากเข้าร่วม")} wide>
      <nav aria-label={t("ประเภทโพสต์")} className="mb-5">
        <ul className="flex flex-wrap gap-1.5 md:gap-2">
          {TYPES.map((tag) => (
            <li key={tag.key}>
              <Link href={link(tag.key, q)} aria-current={tag.key === type.key ? "page" : undefined} className="inline-flex min-h-11 items-center rounded-full bg-ice px-3 text-base font-semibold transition-colors hover:bg-pink/45 md:px-4 md:text-lg aria-[current=page]:bg-pink">{t(tag.label)}</Link>
            </li>
          ))}
        </ul>
      </nav>
      <Filters key={type.key} action="/join" type={type.key} q={q} category={category} categories={type.categories} placeholder={t(type.placeholder)} open={!!(from || to || paid || budget)}>
        {dated && (
          <div className="grid gap-4 md:grid-cols-2">
            <Field label={t("ตั้งแต่วันที่")} name="from" type="date" defaultValue={from} />
            <Field label={t("ถึงวันที่")} name="to" type="date" defaultValue={to} />
          </div>
        )}
        {type.key === "job" && <Check name="paid" defaultChecked={paid}>{t("เฉพาะงานที่มีค่าจ้าง")}</Check>}
        {type.key === "lend" && <Field label={t("งบอย่างน้อย (บาท)")} name="budget" type="number" inputMode="numeric" min={0} max={1000000} defaultValue={budget || ""} />}
      </Filters>
      {cards.length === 0 ? <Empty filtered={!!(q || category || from || to || paid || budget)} href={link(type.key, "")}>{t(type.empty)}</Empty> : <ul className="grid gap-4 md:grid-cols-2 md:gap-5 lg:grid-cols-3">{cards.map((c) => c.card)}</ul>}
    </Page>
  );
}
