/* eslint-disable @next/next/no-img-element -- รูปอยู่ในถังส่วนตัว ลิงก์เปลี่ยนทุกชั่วโมง */
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm } from "@/components/ActionForm";
import { Facts, H2 } from "@/components/list";
import { Page } from "@/components/Page";
import { chooseOffer, setRequestStatus, withdrawOffer } from "@/lib/actions/loans";
import { requireStudent } from "@/lib/auth";
import { baht, budgetText, dayRange, isUuid, today } from "@/lib/format";
import { photoUrls } from "@/lib/photos";
import { OfferForm } from "./OfferForm";

export const metadata = { title: "หาของ · starTUp" };

type Offer = {
  id: string; lender_id: string; fee: number; late_fee: number; meet_place: string; status: string;
  lender: { display_name: string }; item: { name: string; condition: string; value: number; photo_path: string };
};

export default async function GearRequest({ params }: { params: Promise<{ id: string }> }) {
  const { user, supabase } = await requireStudent();
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const { data: r, error } = await supabase.from("gear_requests").select("*, owner:profiles!owner_id(display_name), project:projects(id, title, closed)").eq("id", id).maybeSingle();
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
  const urls = await photoUrls(supabase, rows.map((o) => o.item.photo_path));
  const passed = r.starts_on < today();
  const open = r.status === "open" && !passed && !r.project?.closed;

  return (
    <Page title={r.title}>
      <div className="[overflow-wrap:anywhere]">
        <p>โดย <Link href={`/profiles/${r.owner_id}`} className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">{r.owner.display_name}</Link></p>
        <Facts rows={[["งบ", budgetText(r.budget)], ["วันใช้", dayRange(r.starts_on, r.ends_on)], ["จำนวน", `${r.quantity} ชิ้น`], ["หมวด", r.category]]} />
        {r.project && <p className="mt-3">สำหรับโปรเจกต์ <Link href={`/projects/${r.project.id}`} className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">{r.project.title}</Link></p>}
        {r.details && <p className="mt-4 whitespace-pre-line">{r.details}</p>}
      </div>

      {loan.data && <Link href={`/loans/${loan.data.id}`} className="btn mt-6 w-full bg-navy text-white">ดูข้อตกลงการยืม</Link>}
      {!open && !loan.data && <p className="mt-6 rounded-2xl bg-ice/55 p-4 font-semibold">{r.status === "matched" ? "เจ้าของประกาศเลือกข้อเสนอแล้ว" : passed ? "เลยวันรับของแล้ว ไม่รับข้อเสนอเพิ่ม" : "ประกาศนี้ปิดแล้ว"}</p>}

      {(mine || rows.length > 0) && (
        <section className="mt-10">
          <h2 className={H2}>{mine ? "ข้อเสนอที่ได้รับ" : "ข้อเสนอของคุณ"}</h2>
          {rows.length === 0 && <p className="mt-2">ยังไม่มีใครเสนอของ</p>}
          <ul className="mt-4 flex flex-col gap-4">
            {rows.map((o) => (
              <li key={o.id} className="overflow-hidden rounded-3xl bg-ice/55 leading-normal [overflow-wrap:anywhere]">
                {urls.get(o.item.photo_path) && <img src={urls.get(o.item.photo_path)} alt={`รูป${o.item.name}`} className="max-h-80 w-full bg-ice object-contain" />}
                <div className="flex flex-col gap-3 p-5">
                  <div>
                    <h3 className="font-display text-xl leading-snug">{o.item.name}</h3>
                    {mine && <Link href={`/profiles/${o.lender_id}`} className="inline-flex min-h-11 items-center underline underline-offset-4">ของ {o.lender.display_name}</Link>}
                  </div>
                  {o.fee > r.budget && <p className="self-start rounded-full bg-pink px-3 py-0.5 text-base font-semibold">เกินงบ {baht(o.fee - r.budget)}</p>}
                  <Facts rows={[["ค่ายืม", o.fee ? baht(o.fee) : "ฟรี"], ["ค่าปรับช้า", o.late_fee ? `${baht(o.late_fee)} ต่อวัน` : "ไม่คิด"], ["มูลค่าของ", baht(o.item.value)], ["สภาพ", o.item.condition], ["จุดนัดรับ", o.meet_place]]} />
                  {mine && open && o.status === "pending" && <ActionForm action={chooseOffer.bind(null, o.id)} submit="เลือกข้อเสนอนี้" ask={`เลือกของ ${o.lender.display_name}? ถือว่าคุณยอมรับค่ายืม ค่าปรับ และมูลค่าของตามนี้`} />}
                  {!mine && o.status === "pending" && <ActionForm action={withdrawOffer.bind(null, o.id)} submit="ถอนข้อเสนอ" submitClass="border-2 border-danger text-danger" ask="ถอนข้อเสนอนี้?" />}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {!mine && open && rows.length === 0 && (
        <section className="mt-10">
          <h2 className={`mb-4 ${H2}`}>เสนอให้ยืม</h2>
          <OfferForm requestId={id} budget={r.budget} items={items?.data ?? []} />
        </section>
      )}

      {mine && !loan.data && !passed && (
        <section className="mt-12 border-t-2 border-ice pt-8">
          <ActionForm action={setRequestStatus.bind(null, id, r.status === "open" ? "closed" : "open")} submit={r.status === "open" ? "ปิดประกาศ" : "เปิดประกาศอีกครั้ง"} submitClass="border-2 border-navy" />
        </section>
      )}
    </Page>
  );
}
