import Link from "next/link";
import { Submit } from "@/components/form";
import { Page } from "@/components/Page";
import { logout } from "@/app/login/actions";
import { requireStudent } from "@/lib/auth";
import { cancelDeletion } from "./actions";
import { DeletionForm, ProfileForm } from "./forms";

export const metadata = { title: "โปรไฟล์ของฉัน · starTUp" };

export default async function Me({ searchParams }: { searchParams: Promise<{ welcome?: string }> }) {
  const { user, supabase } = await requireStudent();
  const [profile, contact, deletion, { welcome }] = await Promise.all([
    supabase.from("profiles").select("display_name, faculty, bio, skills, portfolio_url").eq("id", user.id).single(),
    supabase.from("contacts").select("line_id, phone, other").eq("user_id", user.id).single(),
    supabase.from("deletion_requests").select("created_at").eq("user_id", user.id).eq("status", "pending").maybeSingle(),
    searchParams,
  ]);
  if (profile.error || contact.error || deletion.error) throw new Error("load_profile_failed");

  return (
    <Page title="โปรไฟล์ของฉัน">
      {welcome && <p role="status" className="mb-6 rounded-2xl bg-mint px-4 py-3 font-medium">เข้าใช้ครั้งแรกเรียบร้อย เติมโปรไฟล์ให้เพื่อนรู้จักคุณได้เลย</p>}
      {!profile.data.bio && !profile.data.skills.length && <p className="mb-6">ยังไม่มีคำแนะนำตัวและทักษะ เติมไว้จะช่วยให้ถูกรับเข้าทีมง่ายขึ้น</p>}
      <p className="mb-6 [overflow-wrap:anywhere]">
        <span className="block text-soft">{user.email}</span>
        <Link href={`/profiles/${user.id}`} className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">ดูแบบที่คนอื่นเห็น</Link>
      </p>
      <ProfileForm initial={{ ...profile.data, ...contact.data, skills: profile.data.skills.join(", ") }} />

      <form action={logout} className="mt-3 md:hidden">
        <Submit className="bg-ice">ออกจากระบบ</Submit>
      </form>

      <section className="mt-12 border-t-2 border-ice pt-8">
        <h2 className="font-display text-2xl">ลบบัญชี</h2>
        {deletion.data ? (
          <form action={cancelDeletion} className="mt-3 flex flex-col items-start gap-4">
            <p>ส่งคำขอลบบัญชีแล้วเมื่อ {new Date(deletion.data.created_at).toLocaleDateString("th-TH", { timeZone: "Asia/Bangkok", dateStyle: "long" })} รอแอดมินดำเนินการ</p>
            <Submit className="border-2 border-navy">ยกเลิกคำขอ</Submit>
          </form>
        ) : (
          <>
            <p className="mt-2">แอดมินจะดำเนินการให้ ถ้ายังมีการยืมหรือค่าปรับค้างอยู่ ต้องจัดการให้เสร็จก่อน</p>
            <DeletionForm />
          </>
        )}
      </section>
    </Page>
  );
}
