import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm } from "@/components/ActionForm";
import { Area, Field } from "@/components/form";
import { Card, H2 } from "@/components/list";
import { OpeningPanel } from "@/components/OpeningPanel";
import { Page } from "@/components/Page";
import { EditPost } from "@/components/PostExtras";
import { PostView } from "@/components/show";
import { addOpening, setClosed } from "@/lib/actions/posts";
import { requireStudent } from "@/lib/auth";
import { isUuid, today } from "@/lib/format";
import { photoUrls } from "@/lib/photos";
import { getL, pageTitle } from "@/lib/lang";

export const generateMetadata = pageTitle("โปรเจกต์");

type Opening = { id: string; owner_id: string; role: string; details: string; headcount: number; accepted_count: number; closed: boolean };

export default async function Project({ params }: { params: Promise<{ id: string }> }) {
  const { budgetText, dayRange, t } = await getL();
  const { user, supabase } = await requireStudent();
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const [project, openings, gear, members] = await Promise.all([
    supabase.from("projects").select("*, owner:profiles!owner_id(display_name, faculty, photo_path)").eq("id", id).maybeSingle(),
    supabase.from("openings").select("id, owner_id, role, details, headcount, accepted_count, closed").eq("project_id", id).order("created_at"),
    supabase.from("gear_requests").select("id, title, quantity, starts_on, ends_on, budget, status").eq("project_id", id).neq("status", "closed").order("created_at"),
    supabase.rpc("project_members", { p_project: id }),
  ]);
  if (project.error || openings.error || gear.error || members.error) throw new Error("load_project_failed");
  if (!project.data) notFound();
  const p = project.data;
  const mine = p.owner_id === user.id;
  const stopped = p.closed || p.ends_on < today();
  const urls = await photoUrls(supabase, [p.photo_path, p.owner.photo_path]);
  const roles = openings.data as Opening[];

  return (
    <Page title={p.title}>
      <PostView
        kind="team"
        title={p.title}
        photo={urls.get(p.photo_path)}
        ownerId={p.owner_id}
        owner={p.owner}
        ownerPhoto={urls.get(p.owner.photo_path)}
        notice={p.closed ? t("โปรเจกต์นี้ปิดแล้ว") : undefined}
        facts={[[t("หมวด"), t(p.category)], [t("ช่วงเวลา"), dayRange(p.starts_on, p.ends_on)]]}
        details={p.details}
        looking={p.looking_for}
        note={p.looking_note}
      />

      <section className="mt-10">
        <h2 className={H2}>{t("คนที่ขาด")}</h2>
        {roles.length === 0 && <p className="mt-2">{mine ? t("เพิ่มตำแหน่งที่ขาด เพื่อให้คนอื่นกดขอจอยได้") : t("ยังไม่ได้เปิดรับตำแหน่งไหน")}</p>}
        <ul className="mt-4 flex flex-col gap-4">
          {roles.map((o) => {
            const team = (members.data as { opening_id: string; user_id: string; display_name: string }[]).filter((m) => m.opening_id === o.id);
            return (
              <li key={o.id} className="rounded-3xl bg-ice/55 p-5 leading-normal [overflow-wrap:anywhere]">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-display text-xl leading-snug">{o.role}</h3>
                  <span className="flex-none rounded-full bg-white px-3 py-0.5 text-base font-semibold">{t("รับแล้ว {0}/{1}", o.accepted_count, o.headcount)}</span>
                </div>
                {o.details && <p className="mt-1 whitespace-pre-line">{o.details}</p>}
                {!mine && team.length > 0 && (
                  <p className="mt-1">{t("ในทีม:")} {team.map((m, i) => <span key={m.user_id}>{i > 0 && ", "}<Link href={`/profiles/${m.user_id}`} className="font-semibold underline underline-offset-4">{m.display_name}</Link></span>)}</p>
                )}
                <OpeningPanel opening={o} stopped={stopped} verb="ขอจอย" />
              </li>
            );
          })}
        </ul>
        {mine && !stopped && (
          <details open={roles.length === 0} className="mt-4 rounded-3xl border-2 border-dashed border-line p-5">
            <summary className="flex min-h-11 cursor-pointer items-center font-semibold">{t("เพิ่มตำแหน่ง")}</summary>
            <ActionForm action={addOpening.bind(null, id)} submit={t("เพิ่มตำแหน่ง")} className="mt-3 flex flex-col gap-5">
              <Field label={t("ตำแหน่ง")} name="role" required maxLength={80} placeholder={t("เช่น คนทำสไลด์")} />
              <Field label={t("จำนวนคน")} name="headcount" type="number" inputMode="numeric" required min={1} max={50} defaultValue={1} />
              <Area label={t("ต้องทำอะไรบ้าง")} name="details" maxLength={2000} rows={3} />
            </ActionForm>
          </details>
        )}
      </section>

      {(gear.data.length > 0 || (mine && !stopped)) && (
        <section className="mt-10">
          <h2 className={H2}>{t("ของที่ขาด")}</h2>
          <ul className="mt-4 flex flex-col gap-3">
            {gear.data.map((g) => <Card key={g.id} href={`/borrow/${g.id}`} title={g.title} badge={g.status === "matched" ? t("ได้แล้ว") : t("{0} ชิ้น", g.quantity)} lines={[budgetText(g.budget), dayRange(g.starts_on, g.ends_on)]} />)}
          </ul>
          {mine && !stopped && <Link href={`/borrow/new?project=${id}`} className="btn mt-4 w-full border-2 border-navy">{t("เพิ่มของที่ขาด")}</Link>}
        </section>
      )}

      {mine && (
        <section className="mt-12 flex flex-col gap-5 border-t-2 border-ice pt-8">
          <EditPost table="projects" id={id} photo={urls.get(p.photo_path)} tags={p.looking_for} note={p.looking_note} />
          <ActionForm action={setClosed.bind(null, "projects", id, !p.closed)} submit={p.closed ? t("เปิดโปรเจกต์อีกครั้ง") : t("ปิดโปรเจกต์")} submitClass="border-2 border-navy" ask={p.closed ? undefined : t("ปิดโปรเจกต์? ตำแหน่งและของที่ขาดจะหยุดรับคนใหม่")} />
        </section>
      )}
    </Page>
  );
}
