import Link from "next/link";
import { Submit } from "@/components/form";
import { Page } from "@/components/Page";
import { requireStudent } from "@/lib/auth";
import { photoUrls } from "@/lib/photos";
import { cancelDeletion } from "../actions";
import { DeletionForm, ProfileForm } from "../forms";
import { getL, pageTitle } from "@/lib/lang";

export const generateMetadata = pageTitle("แก้ไขโปรไฟล์");

export default async function EditProfile() {
  const { longDate, t } = await getL();
  const { user, supabase } = await requireStudent();
  const [profile, contact, deletion] = await Promise.all([
    supabase.from("profiles").select("display_name, faculty, bio, skills, portfolio_url, photo_path, looking_for, looking_note, availability").eq("id", user.id).single(),
    supabase.from("contacts").select("line_id, phone, other").eq("user_id", user.id).single(),
    supabase.from("deletion_requests").select("created_at").eq("user_id", user.id).eq("status", "pending").maybeSingle(),
  ]);
  if (profile.error || contact.error || deletion.error) throw new Error("load_profile_failed");
  const { skills, looking_for, photo_path, ...text } = profile.data;
  const urls = await photoUrls(supabase, [photo_path]);

  return (
    <Page title={t("แก้ไขโปรไฟล์")}>
      <p className="mb-6 [overflow-wrap:anywhere]">
        <span className="block text-soft">{user.email}</span>
        <Link href={`/profiles/${user.id}`} className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">{t("ดูแบบที่คนอื่นเห็น")}</Link>
      </p>
      <ProfileForm initial={{ ...text, ...contact.data }} photo={urls.get(photo_path)} skills={skills} lookingFor={looking_for} />

      <section className="mt-12 border-t-2 border-ice pt-8">
        <h2 className="font-display text-2xl">{t("ลบบัญชี")}</h2>
        {deletion.data ? (
          <form action={cancelDeletion} className="mt-3 flex flex-col items-start gap-4">
            <p>{t("ส่งคำขอลบบัญชีแล้วเมื่อ {0} รอแอดมินดำเนินการ", longDate(deletion.data.created_at))}</p>
            <Submit className="border-2 border-navy">{t("ยกเลิกคำขอ")}</Submit>
          </form>
        ) : (
          <>
            <p className="mt-2">{t("แอดมินจะดำเนินการให้ ถ้ายังมีการยืมหรือค่าปรับค้างอยู่ ต้องจัดการให้เสร็จก่อน")}</p>
            <DeletionForm />
          </>
        )}
      </section>
    </Page>
  );
}
