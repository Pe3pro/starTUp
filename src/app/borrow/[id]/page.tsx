/* eslint-disable @next/next/no-img-element -- รูปอยู่ในถังส่วนตัว ลิงก์เปลี่ยนทุกชั่วโมง */
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm } from "@/components/ActionForm";
import { Facts, H2 } from "@/components/list";
import { Page } from "@/components/Page";
import { EditPost } from "@/components/PostExtras";
import { PostView } from "@/components/show";
import { chooseOffer, setRequestStatus, withdrawOffer } from "@/lib/actions/loans";
import { requireStudent } from "@/lib/auth";
import { isUuid, today } from "@/lib/format";
import { photoUrls } from "@/lib/photos";
import { OfferForm } from "./OfferForm";
import { getL, pageTitle } from "@/lib/lang";

export const generateMetadata = pageTitle("หาของ");

type Offer = {
  id: string; lender_id: string; fee: number; late_fee: number; meet_place: string; status: string;
  lender: { display_name: string }; item: { name: string; condition: string; value: number; photo_path: string };
};

export default async function GearRequest({ params }: { params: Promise<{ id: string }> }) {
  const { baht, budgetText, dayRange, t } = await getL();
  const { user, supabase } = await requireStudent();
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const { data: r, error } = await supabase.from("gear_requests").select("*, owner:profiles!owner_id(display_name, faculty, photo_path), project:projects(id, title, closed)").eq("id", id).maybeSingle();
  if (error) throw new Error("load_request_failed");
  if (!r) notFound();
  const mine = r.owner_id === user.id;
  const [offers, loan, items] = await Promise.all([
    supabase.from("offers").select("id, lender_id, fee, late_fee, meet_place, status, lender:profiles!lender_id(display_name), item:items(name, condition, value, photo_path)").eq("request_id", id).neq("status", "withdrawn").order("fee"),
    supabase.from("loans").select("id").eq("request_id", id).neq("status", "cancelled").maybeSingle(),
    mine ? null : supabase.from("items").select("id, name").eq("owner_id", user.id).order("created_at", { ascending: false }),
  ]);
  if (offers.error || loan.error || items?.error) throw new Error("load_offers_failed");
  const rows = offers.data as unknown as Offer[];
  const urls = await photoUrls(supabase, [r.photo_path, r.owner.photo_path, ...rows.map((o) => o.item.photo_path)]);
  const passed = r.starts_on < today();
  const open = r.status === "open" && !passed && !r.project?.closed;

  return (
    <Page title={r.title}>
      <PostView kind="gear" title={r.title} photo={urls.get(r.photo_path)} ownerId={r.owner_id} owner={r.owner} ownerPhoto={urls.get(r.owner.photo_path)} facts={[[t("งบ"), budgetText(r.budget)], [t("วันใช้"), dayRange(r.starts_on, r.ends_on)], [t("จำนวน"), t("{0} ชิ้น", r.quantity)], [t("หมวด"), t(r.category)]]} details={r.details}>
        {r.project && <p>{t("สำหรับโปรเจกต์")} <Link href={`/projects/${r.project.id}`} className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">{r.project.title}</Link></p>}
      </PostView>

      {loan.data && <Link href={`/loans/${loan.data.id}`} className="btn mt-6 w-full bg-navy text-white">{t("ดูข้อตกลงการยืม")}</Link>}
      {!open && !loan.data && <p className="mt-6 rounded-2xl bg-ice/55 p-4 font-semibold">{r.status === "matched" ? t("เจ้าของประกาศเลือกข้อเสนอแล้ว") : passed ? t("เลยวันรับของแล้ว ไม่รับข้อเสนอเพิ่ม") : t("ประกาศนี้ปิดแล้ว")}</p>}

      {(mine || rows.length > 0) && (
        <section className="mt-10">
          <h2 className={H2}>{mine ? t("ข้อเสนอที่ได้รับ") : t("ข้อเสนอของคุณ")}</h2>
          {rows.length === 0 && <p className="mt-2">{t("ยังไม่มีใครเสนอของ")}</p>}
          <ul className="mt-4 flex flex-col gap-4">
            {rows.map((o) => (
              <li key={o.id} className="overflow-hidden rounded-3xl bg-ice/55 leading-normal [overflow-wrap:anywhere]">
                {urls.get(o.item.photo_path) && <img src={urls.get(o.item.photo_path)} alt={t("รูป{0}", o.item.name)} className="max-h-80 w-full bg-ice object-contain" />}
                <div className="flex flex-col gap-3 p-5">
                  <div>
                    <h3 className="font-display text-xl leading-snug">{o.item.name}</h3>
                    {mine && <Link href={`/profiles/${o.lender_id}`} className="inline-flex min-h-11 items-center underline underline-offset-4">{t("ของ {0}", o.lender.display_name)}</Link>}
                  </div>
                  {o.fee > r.budget && <p className="self-start rounded-full bg-pink px-3 py-0.5 text-base font-semibold">{t("เกินงบ {0}", baht(o.fee - r.budget))}</p>}
                  <Facts rows={[[t("ค่ายืม"), o.fee ? baht(o.fee) : t("ฟรี")], [t("ค่าปรับช้า"), o.late_fee ? t("{0} ต่อวัน", baht(o.late_fee)) : t("ไม่คิด")], [t("มูลค่าของ"), baht(o.item.value)], [t("สภาพ"), o.item.condition], [t("จุดนัดรับ"), o.meet_place]]} />
                  {mine && open && o.status === "pending" && <ActionForm action={chooseOffer.bind(null, o.id)} submit={t("เลือกข้อเสนอนี้")} ask={t("เลือกของ {0}? ถือว่าคุณยอมรับค่ายืม ค่าปรับ และมูลค่าของตามนี้", o.lender.display_name)} />}
                  {!mine && o.status === "pending" && <ActionForm action={withdrawOffer.bind(null, o.id)} submit={t("ถอนข้อเสนอ")} submitClass="border-2 border-danger text-danger" ask={t("ถอนข้อเสนอนี้?")} />}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {!mine && open && rows.length === 0 && (
        <section className="mt-10">
          <h2 className={`mb-4 ${H2}`}>{t("เสนอให้ยืม")}</h2>
          <OfferForm requestId={id} budget={r.budget} items={items?.data ?? []} />
        </section>
      )}

      {mine && !loan.data && !passed && (
        <section className="mt-12 flex flex-col gap-5 border-t-2 border-ice pt-8">
          <EditPost table="gear_requests" id={id} photo={urls.get(r.photo_path)} />
          <ActionForm action={setRequestStatus.bind(null, id, r.status === "open" ? "closed" : "open")} submit={r.status === "open" ? t("ปิดประกาศ") : t("เปิดประกาศอีกครั้ง")} submitClass="border-2 border-navy" />
        </section>
      )}
    </Page>
  );
}
