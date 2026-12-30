import Link from "next/link";
import { apply, setApplication, setClosed } from "@/lib/actions/posts";
import { requireStudent } from "@/lib/auth";
import { ActionForm } from "./ActionForm";
import { Contact, type ContactRow } from "./Contact";
import { FileInput } from "./FileInput";
import { Area, Field } from "./form";
import { getL } from "@/lib/lang";
import { resumeUrl } from "@/lib/photos";

type Application = { id: string; applicant_id: string; message: string; portfolio_url: string; file_path?: string; file_name?: string; status: string; applicant: { display_name: string; faculty: string } };
type Opening = { id: string; owner_id: string; headcount: number; accepted_count: number; closed: boolean };

export const APPLICATION_STATUS: Record<string, string> = { pending: "รอคำตอบ", accepted: "ได้รับเลือกแล้ว", rejected: "ไม่ได้รับเลือก", withdrawn: "ถอนแล้ว" };

/** ใช้ร่วมกันทั้งตำแหน่งในทีมและงานเดี่ยว: เจ้าของเห็นคนสมัคร คนอื่นเห็นฟอร์มสมัคร */
export async function OpeningPanel({ opening, stopped, verb }: { opening: Opening; stopped: boolean; verb: "ขอจอย" | "สมัคร" }) {
  const { t } = await getL();
  const { user, supabase } = await requireStudent();
  const mine = opening.owner_id === user.id;
  const { data, error } = await supabase
    .from("applications")
    .select("*, applicant:profiles!applicant_id(display_name, faculty)")
    .eq("opening_id", opening.id)
    .neq("status", "withdrawn")
    .order("created_at");
  if (error) throw new Error("load_applications_failed");
  const applications = data as unknown as Application[];
  const full = opening.accepted_count >= opening.headcount;

  if (mine) {
    const accepted = applications.filter((a) => a.status === "accepted").map((a) => a.applicant_id);
    const contacts = accepted.length ? await supabase.from("contacts").select("user_id, line_id, phone, other").in("user_id", accepted) : null;
    // ปฏิเสธไปแล้วเปิด CV ไม่ได้อีก
    const files = new Map(await Promise.all(applications.filter((a) => a.status !== "rejected").map(async (a) => [a.id, await resumeUrl(supabase, a.file_path, a.file_name)] as const)));
    const contactOf = (id: string) => (contacts?.data as ContactRow[] | undefined)?.find((c) => c.user_id === id);
    return (
      <div className="mt-4 flex flex-col gap-3">
        {applications.length === 0 && <p className="text-soft">{t("ยังไม่มีคน{0}", verb)}</p>}
        {applications.map((a) => (
          <article key={a.id} className="flex flex-col gap-3 rounded-2xl bg-white p-4 leading-normal [overflow-wrap:anywhere]">
            <div className="flex items-start justify-between gap-3">
              <p>
                <Link href={`/profiles/${a.applicant_id}`} className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">{a.applicant.display_name}</Link>
                {a.applicant.faculty && <span className="block text-base text-soft">{a.applicant.faculty}</span>}
              </p>
              <span className="flex-none text-base font-semibold text-soft">{a.status === "accepted" ? t("รับแล้ว") : a.status === "rejected" ? t("ปฏิเสธแล้ว") : t("รอคุณตอบ")}</span>
            </div>
            <p className="whitespace-pre-line">{a.message}</p>
            {a.portfolio_url && <a href={a.portfolio_url} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">{t("ดูผลงาน: {0}", a.portfolio_url)}</a>}
            {files.get(a.id) && <a href={files.get(a.id)} download className="btn w-full bg-ice leading-snug">{t("ดาวน์โหลด CV: {0}", a.file_name ?? "")}</a>}
            {a.status === "accepted" && <Contact contact={contactOf(a.applicant_id)} />}
            {a.status === "pending" && (
              <div className="grid grid-cols-2 gap-2">
                {full ? <p className="self-center text-base text-soft">{t("รับครบแล้ว")}</p> : <ActionForm action={setApplication.bind(null, a.id, "accepted")} submit={t("รับ")} className="flex flex-col gap-2" />}
                <ActionForm action={setApplication.bind(null, a.id, "rejected")} submit={t("ปฏิเสธ")} submitClass="border-2 border-navy" ask={t("ปฏิเสธ {0}? เปลี่ยนใจทีหลังไม่ได้", a.applicant.display_name)} className="flex flex-col gap-2" />
              </div>
            )}
            {a.status === "accepted" && <ActionForm action={setApplication.bind(null, a.id, "rejected")} submit={t("นำออก")} submitClass="border-2 border-danger text-danger" ask={t("นำ {0} ออก? เปลี่ยนใจทีหลังไม่ได้", a.applicant.display_name)} />}
          </article>
        ))}
        {!stopped && !full && <ActionForm action={setClosed.bind(null, "openings", opening.id, !opening.closed)} submit={opening.closed ? t("เปิดรับอีกครั้ง") : t("ปิดรับ")} submitClass="border-2 border-navy" />}
      </div>
    );
  }

  const own = applications.find((a) => a.applicant_id === user.id);
  if (own) {
    const contact = own.status === "accepted" ? await supabase.from("contacts").select("user_id, line_id, phone, other").eq("user_id", opening.owner_id).maybeSingle() : null;
    return (
      <div className="mt-4 flex flex-col gap-3">
        <p className="rounded-2xl bg-white p-4 font-semibold">{t("{0}แล้ว: {1}", verb, t(APPLICATION_STATUS[own.status]))}</p>
        {own.file_name && own.status !== "rejected" && <p className="text-base text-soft">{t("แนบไฟล์แล้ว: {0}", own.file_name)}</p>}
        <Contact contact={(contact?.data as ContactRow | null) ?? undefined} />
        {own.status !== "rejected" && <ActionForm action={setApplication.bind(null, own.id, "withdrawn")} submit={own.status === "accepted" ? t("ขอออก") : t("ถอนใบสมัคร")} submitClass="border-2 border-danger text-danger" ask={t("แน่ใจไหม")} />}
      </div>
    );
  }
  if (stopped || opening.closed || full) return <p className="mt-3 font-semibold text-soft">{full ? t("รับครบแล้ว") : t("ปิดรับแล้ว")}</p>;

  const profile = await supabase.from("profiles").select("portfolio_url").eq("id", user.id).maybeSingle();
  return (
    <details className="mt-4 [&[open]>summary]:mb-4">
      <summary className="btn flex w-full bg-navy text-white">{t(verb)}</summary>
      <ActionForm action={apply.bind(null, opening.id)} submit={t("ส่งคำ{0}", verb)} submitClass="bg-mint">
        <Area label={t("แนะนำตัวสั้นๆ")} name="message" required maxLength={1000} placeholder={t("เคยทำอะไร ว่างช่วงไหน")} />
        <Field label={t("ลิงก์ผลงาน")} name="portfolio_url" type="url" maxLength={500} placeholder="https://" defaultValue={profile.data?.portfolio_url} hint={t("ไม่บังคับ แต่ช่วยให้ถูกเลือกง่ายขึ้น")} />
        <FileInput label={t("CV หรือ resume (ไม่บังคับ)")} name="resume" hint={t("PDF, Word, JPG หรือ PNG ไม่เกิน 4 MB เห็นเฉพาะเจ้าของโพสต์นี้")} />
        <p className="text-base leading-normal text-soft">{t("ถ้าถูกรับ อีกฝ่ายจะเห็นช่องทางติดต่อในโปรไฟล์ของคุณ และคุณจะเห็นของเขา")}</p>
      </ActionForm>
    </details>
  );
}
