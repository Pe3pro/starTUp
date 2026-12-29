import { APPLICATION_STATUS } from "@/components/OpeningPanel";
import { Card, H2 } from "@/components/list";
import { Page } from "@/components/Page";
import { requireStudent } from "@/lib/auth";
import { daysLate, loanNote, type LoanState } from "@/lib/loans";
import { getL, pageTitle } from "@/lib/lang";

export const generateMetadata = pageTitle("รายการของฉัน");

type Pending = { status: string }[];
type Loan = LoanState & { id: string; item_name: string };
type Project = { id: string; title: string; closed: boolean; openings: { applications: Pending }[] };
type Job = { id: string; role: string; closed: boolean; headcount: number; accepted_count: number; applications: Pending };
type Request = { id: string; title: string; status: string; offers: Pending };
type Application = { id: string; status: string; opening: { id: string; role: string; project: { id: string; title: string } | null } };
type Offer = { id: string; fee: number; request: { id: string; title: string; status: string }; item: { name: string } };

const waiting = (rows: Pending) => rows.filter((r) => r.status === "pending").length;

export default async function My() {
  const L = await getL();
  const { baht, dayRange, t } = L;
  const { user, supabase } = await requireStudent();
  const mine = { ascending: false };
  const [loans, projects, jobs, requests, applications, offers] = await Promise.all([
    supabase.from("loans").select("id, item_name, borrower_id, status, starts_on, ends_on, return_marked_at").or(`borrower_id.eq.${user.id},lender_id.eq.${user.id}`).neq("status", "cancelled").order("created_at", mine),
    supabase.from("projects").select("id, title, closed, openings(applications(status))").eq("owner_id", user.id).order("created_at", mine),
    supabase.from("openings").select("id, role, closed, headcount, accepted_count, applications(status)").eq("owner_id", user.id).is("project_id", null).order("created_at", mine),
    supabase.from("gear_requests").select("id, title, status, offers(status)").eq("owner_id", user.id).order("created_at", mine),
    supabase.from("applications").select("id, status, opening:openings(id, role, project:projects(id, title))").eq("applicant_id", user.id).neq("status", "withdrawn").order("created_at", mine),
    supabase.from("offers").select("id, fee, request:gear_requests(id, title, status), item:items(name)").eq("lender_id", user.id).eq("status", "pending").order("created_at", mine),
  ]);
  if (loans.error || projects.error || jobs.error || requests.error || applications.error || offers.error) throw new Error("load_my_failed");

  const count = (n: number, text: string) => (n ? t(text, n) : undefined);
  const sections = [
    {
      title: t("การยืม"),
      cards: (loans.data as Loan[]).map((l) => (
        <Card key={l.id} href={`/loans/${l.id}`} title={l.item_name} badge={l.borrower_id === user.id ? t("คุณยืม") : t("คุณให้ยืม")} lines={[<strong key="note">{loanNote(l, user.id, L)}</strong>, dayRange(l.starts_on, l.ends_on)]} tone={daysLate(l) || l.status === "owing" ? "bg-pink/40" : l.status === "closed" ? undefined : "bg-mint/40"} />
      )),
    },
    {
      title: t("ประกาศของฉัน"),
      cards: [
        ...(projects.data as unknown as Project[]).map((p) => <Card key={p.id} href={`/projects/${p.id}`} title={p.title} badge={count(p.openings.reduce((n, o) => n + waiting(o.applications), 0), "{0} คนรอตอบ")} lines={[p.closed ? t("หาทีม ปิดแล้ว") : t("หาทีม")]} />),
        ...(jobs.data as unknown as Job[]).map((j) => <Card key={j.id} href={`/jobs/${j.id}`} title={j.role} badge={count(waiting(j.applications), "{0} คนรอตอบ")} lines={[j.closed ? t("หาคน ปิดรับแล้ว") : t("หาคน รับแล้ว {0}/{1}", j.accepted_count, j.headcount)]} />),
        ...(requests.data as unknown as Request[]).map((r) => <Card key={r.id} href={`/borrow/${r.id}`} title={r.title} badge={r.status === "open" ? count(waiting(r.offers), "{0} ข้อเสนอรอตอบ") : undefined} lines={[r.status === "open" ? t("หาของ") : r.status === "matched" ? t("หาของ เลือกข้อเสนอแล้ว") : t("หาของ ปิดแล้ว")]} />),
      ],
    },
    {
      title: t("ที่ฉันสมัคร"),
      cards: (applications.data as unknown as Application[]).map((a) => (
        <Card key={a.id} href={a.opening.project ? `/projects/${a.opening.project.id}` : `/jobs/${a.opening.id}`} title={a.opening.role} badge={t(APPLICATION_STATUS[a.status])} lines={[a.opening.project?.title]} tone={a.status === "accepted" ? "bg-mint/40" : undefined} />
      )),
    },
    {
      title: t("ของที่ฉันเสนอให้ยืม"),
      cards: (offers.data as unknown as Offer[]).map((o) => (
        <Card key={o.id} href={`/borrow/${o.request.id}`} title={o.item.name} badge={o.request.status === "open" ? t("รอคำตอบ") : t("ไม่ได้รับเลือก")} lines={[t("ให้ {0}", o.request.title), o.fee ? t("ค่ายืม {0}", baht(o.fee)) : t("ให้ยืมฟรี")]} />
      )),
    },
  ].filter((s) => s.cards.length > 0);

  return (
    <Page title={t("รายการของฉัน")}>
      {sections.length === 0 && <p>{t("ยังไม่มีรายการ เมื่อคุณโพสต์ สมัคร หรือเสนอของให้ยืม จะตามดูได้ที่นี่")}</p>}
      <div className="flex flex-col gap-10">
        {sections.map((s) => (
          <section key={s.title}>
            <h2 className={H2}>{s.title}</h2>
            <ul className="mt-4 flex flex-col gap-3">{s.cards}</ul>
          </section>
        ))}
      </div>
    </Page>
  );
}
