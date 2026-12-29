/* eslint-disable @next/next/no-img-element -- รูปอยู่ในถังส่วนตัว ลิงก์เปลี่ยนทุกชั่วโมง */
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm } from "@/components/ActionForm";
import { Contact, type ContactRow } from "@/components/Contact";
import { Area, Check, Field } from "@/components/form";
import { Facts, H2 } from "@/components/list";
import { LoanSteps } from "@/components/LoanSteps";
import { Page } from "@/components/Page";
import { PhotoInput } from "@/components/PhotoInput";
import { addLoanPhoto, confirmReturn, loanStep } from "@/lib/actions/loans";
import { requireStudent } from "@/lib/auth";
import { daysBetween, isUuid, thaiDate, today } from "@/lib/format";
import { daysLate, loanNote, loanSteps } from "@/lib/loans";
import { photoUrls } from "@/lib/photos";
import { getL, pageTitle } from "@/lib/lang";


export const generateMetadata = pageTitle("ข้อตกลงการยืม");

type Photo = { id: string; phase: "pickup" | "return"; path: string; uploaded_by: string; created_at: string };

export default async function Loan({ params }: { params: Promise<{ id: string }> }) {
  const L = await getL();
  const { baht, dateTime, day, t } = L;
  const { user, supabase } = await requireStudent();
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const [loan, photos, penalty] = await Promise.all([
    supabase.from("loans").select("*, borrower:profiles!borrower_id(display_name), lender:profiles!lender_id(display_name)").eq("id", id).maybeSingle(),
    supabase.from("loan_photos").select("id, phase, path, uploaded_by, created_at").eq("loan_id", id).order("created_at"),
    supabase.from("penalties").select("*").eq("loan_id", id).maybeSingle(),
  ]);
  if (loan.error || photos.error || penalty.error) throw new Error("load_loan_failed");
  if (!loan.data) notFound();
  const l = loan.data;
  const borrower = l.borrower_id === user.id;
  const lender = l.lender_id === user.id;
  const otherId = borrower ? l.lender_id : l.borrower_id;
  const pics = photos.data as Photo[];
  const [urls, contact] = await Promise.all([
    photoUrls(supabase, [l.item_photo_path, ...pics.map((p) => p.path)]),
    borrower || lender ? supabase.from("contacts").select("user_id, line_id, phone, other").eq("user_id", otherId).maybeSingle() : null,
  ]);
  const late = daysLate(l);
  const lateDue = Math.min(late * l.late_fee, l.item_value);
  const has = (phase: Photo["phase"]) => pics.some((p) => p.phase === phase);
  const phase = l.status === "agreed" ? "pickup" : l.status === "active" ? "return" : null;
  const step = (name: Parameters<typeof loanStep>[1]) => loanStep.bind(null, id, name);
  const who = (uid: string) => (uid === l.borrower_id ? l.borrower.display_name : l.lender.display_name);

  return (
    <Page title={l.item_name}>
      <p className={`rounded-2xl px-4 py-3 font-semibold ${late || l.status === "owing" ? "bg-pink/40" : "bg-mint"}`}>
        {loanNote(l, user.id, L)}
        {late > 0 && l.late_fee > 0 && " " + t("ค่าปรับถึง{0} {1}", l.return_marked_at ? t("วันที่แจ้งคืน") : t("วันนี้"), baht(lateDue))}
      </p>
      {l.status !== "cancelled" && <div className="mt-6"><LoanSteps steps={loanSteps(l, L)} /></div>}

      <section className="mt-10">
        <h2 className={H2}>{t("ข้อตกลง")}</h2>
        {urls.get(l.item_photo_path) && <img src={urls.get(l.item_photo_path)} alt={t("รูป{0}", l.item_name)} className="mt-3 max-h-80 w-full rounded-3xl bg-ice object-contain" />}
        <div className="[overflow-wrap:anywhere]">
          <Facts
            rows={[
              [t("คนยืม"), l.borrower.display_name],
              [t("เจ้าของ"), l.lender.display_name],
              [t("จำนวน"), t("{0} ชิ้น", l.quantity)],
              [t("วันรับ"), day(l.starts_on)],
              [t("วันคืน"), day(l.ends_on)],
              [t("ค่ายืม"), l.fee ? t("{0} จ่ายตอนรับของ", baht(l.fee)) : t("ฟรี")],
              [t("คืนช้า"), l.late_fee ? t("{0} ต่อวัน", baht(l.late_fee)) : t("ไม่คิด")],
              [t("ทำพัง"), t("ค่าซ่อมจริง ไม่เกิน {0}", baht(l.item_value))],
              [t("ไม่คืน"), baht(l.item_value)],
              [t("สภาพ"), l.condition],
              [t("จุดนัดรับ"), l.meet_place],
            ]}
          />
        </div>
        <p className="mt-3 text-base leading-normal text-soft">
          {t("คนยืมยืนยัน")} {dateTime(l.borrower_confirmed_at)}
          {l.lender_confirmed_at && <><br />{t("เจ้าของยืนยัน")} {dateTime(l.lender_confirmed_at)}</>}
          {l.picked_up_at && <><br />{t("รับของ")} {dateTime(l.picked_up_at)}</>}
          {l.fee_paid_at && <><br />{t("เจ้าของได้รับค่ายืม")} {dateTime(l.fee_paid_at)}</>}
          {l.return_marked_at && <><br />{t("คนยืมแจ้งว่าคืนแล้ว")} {dateTime(l.return_marked_at)}</>}
          {l.returned_on && <><br />{t("เจ้าของได้ของคืนวันที่")} {day(l.returned_on)}</>}
        </p>
        {contact?.data && <div className="mt-4"><Contact contact={contact.data as ContactRow} /></div>}
      </section>

      {penalty.data && (
        <section className="mt-10 rounded-3xl bg-pink/40 p-5">
          <h2 className={H2}>{t("ค่าปรับ {0}", baht(penalty.data.total))}</h2>
          <Facts
            rows={[
              ...(penalty.data.lost ? [[t("ไม่คืนของ"), baht(l.item_value)]] : []),
              ...(penalty.data.late_amount ? [[t("ช้า {0} วัน", penalty.data.days_late), baht(penalty.data.late_amount)]] : []),
              ...(penalty.data.damage_amount ? [[t("ค่าซ่อม"), baht(penalty.data.damage_amount)]] : []),
            ]}
          />
          {penalty.data.note && <p className="mt-3 whitespace-pre-line [overflow-wrap:anywhere]">{penalty.data.note}</p>}
          <p className="mt-3">{penalty.data.paid_at ? t("จ่ายแล้ว {0}", dateTime(penalty.data.paid_at)) : borrower ? t("โอนให้เจ้าของโดยตรง แล้วให้เจ้าของกดยืนยัน ระหว่างนี้ยืมของใหม่ไม่ได้") : t("เว็บไม่ได้ถือเงิน คนยืมต้องโอนให้คุณโดยตรง")}</p>
        </section>
      )}

      {(pics.length > 0 || phase) && (
        <section className="mt-10">
          <h2 className={H2}>{t("รูปสภาพของ")}</h2>
          {(["pickup", "return"] as const).filter(has).map((ph) => (
            <div key={ph} className="mt-3">
              <h3 className="font-semibold">{ph === "pickup" ? t("ตอนรับ") : t("ตอนคืน")}</h3>
              <ul className="mt-2 grid grid-cols-2 gap-3">
                {pics.filter((p) => p.phase === ph).map((p) => (
                  <li key={p.id} className="text-sm leading-snug text-soft">
                    <a href={urls.get(p.path)} target="_blank" rel="noopener noreferrer"><img src={urls.get(p.path)} alt={t("สภาพ{0} ถ่ายโดย {1}", ph === "pickup" ? t("ตอนรับ") : t("ตอนคืน"), who(p.uploaded_by))} className="aspect-square w-full rounded-2xl bg-ice object-cover" /></a>
                    <span className="mt-1 block">{who(p.uploaded_by)}, {dateTime(p.created_at)}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          {phase && (borrower || lender) && (
            <ActionForm action={addLoanPhoto.bind(null, id)} submit={t("บันทึกรูป")} submitClass="bg-mint" className="mt-4 flex flex-col gap-4">
              <PhotoInput label={phase === "pickup" ? t("ถ่ายรูปตอนรับของ") : t("ถ่ายรูปตอนคืนของ")} hint={t("ถ่ายให้เห็นรอยและอุปกรณ์ครบ ใช้เป็นหลักฐานของทั้งสองฝ่าย")} />
            </ActionForm>
          )}
        </section>
      )}

      <div className="mt-10 flex flex-col gap-5">
        {lender && l.status === "proposed" && <ActionForm action={step("confirm_loan")} submit={t("ยืนยันข้อตกลง")} ask={t("ยืนยันให้ยืมตามเงื่อนไขนี้? ยืนยันแล้วแก้เงื่อนไขไม่ได้")} />}
        {borrower && l.status === "agreed" && (has("pickup") ? <ActionForm action={step("confirm_pickup")} submit={t("ได้รับของแล้ว")} ask={t("ยืนยันว่าได้รับของแล้วและสภาพตรงกับรูป?")} /> : <p className="text-soft">{t("บันทึกรูปตอนรับก่อน แล้วปุ่ม “ได้รับของแล้ว” จะขึ้นมา")}</p>)}
        {lender && l.fee > 0 && !l.fee_paid_at && ["agreed", "active", "owing", "closed"].includes(l.status) && <ActionForm action={step("confirm_fee_paid")} submit={t("ได้รับค่ายืม {0} แล้ว", baht(l.fee))} submitClass="bg-mint" />}
        {borrower && l.status === "active" && !l.return_marked_at && (has("return") ? <ActionForm action={step("mark_returned")} submit={t("คืนของแล้ว")} /> : <p className="text-soft">{t("ตอนคืน ให้บันทึกรูปก่อน แล้วปุ่ม “คืนของแล้ว” จะขึ้นมา")}</p>)}
        {lender && l.status === "active" && (has("return") ? (
          <section className="rounded-3xl bg-ice/55 p-5">
            <h2 className={`mb-4 ${H2}`}>{t("ได้ของคืนแล้ว")}</h2>
            <ActionForm action={confirmReturn.bind(null, id)} submit={t("ยืนยันว่าได้ของคืน")} ask={t("ยืนยันการคืน? ระบบจะคิดค่าปรับให้ และแก้ทีหลังไม่ได้")} className="group flex flex-col gap-5">
              <Field label={t("ได้ของคืนวันไหน")} name="returned_on" type="date" required max={today()} defaultValue={l.return_marked_at ? thaiDate(new Date(l.return_marked_at)) : today()} hint={l.late_fee ? t("ถ้าหลัง {0} จะคิดค่าปรับวันละ {1}", day(l.ends_on), baht(l.late_fee)) : undefined} />
              <Check name="damaged">{t("ของเสียหาย ต้องซ่อม")}</Check>
              <div className="hidden flex-col gap-5 group-has-[[name=damaged]:checked]:flex">
                <Field label={t("ค่าซ่อมจริง (บาท)")} name="damage" type="number" inputMode="numeric" min={1} max={l.item_value} hint={t("ไม่เกิน {0}", baht(l.item_value))} />
                <Area label={t("เสียหายตรงไหน")} name="note" maxLength={500} rows={3} />
              </div>
            </ActionForm>
          </section>
        ) : <p className="text-soft">{t("ตอนได้ของคืน ให้บันทึกรูปก่อน แล้วฟอร์มยืนยันการคืนจะขึ้นมา")}</p>)}
        {lender && l.status === "active" && daysBetween(l.ends_on, today()) >= 7 && <ActionForm action={step("report_lost")} submit={t("แจ้งว่าไม่ได้ของคืน")} submitClass="border-2 border-danger text-danger" ask={t("แจ้งว่าไม่ได้ของคืน? คนยืมจะต้องจ่าย {0}", baht(l.item_value))} />}
        {lender && l.status === "owing" && <ActionForm action={step("confirm_penalty_paid")} submit={t("ได้รับค่าปรับแล้ว")} ask={t("ยืนยันว่าได้รับค่าปรับครบแล้ว?")} />}
        {(borrower || lender) && ["proposed", "agreed"].includes(l.status) && <ActionForm action={step("cancel_loan")} submit={t("ยกเลิกการยืม")} submitClass="border-2 border-danger text-danger" ask={t("ยกเลิกการยืมนี้? ประกาศหาของจะกลับมาเปิดรับข้อเสนออีกครั้ง")} />}
        <Link href={`/borrow/${l.request_id}`} className="btn underline underline-offset-4">{t("ดูประกาศหาของ")}</Link>
      </div>
    </Page>
  );
}
