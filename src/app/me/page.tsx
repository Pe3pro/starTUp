import { logout } from "@/app/login/actions";
import { Submit } from "@/components/form";
import { ProfileView } from "@/components/ProfileView";
import { requireStudent } from "@/lib/auth";
import { getL, pageTitle } from "@/lib/lang";

export const generateMetadata = pageTitle("โปรไฟล์ของฉัน");

export default async function Me({ searchParams }: { searchParams: Promise<{ welcome?: string }> }) {
  const { t } = await getL();
  const { user } = await requireStudent();
  const { welcome } = await searchParams;
  return (
    <ProfileView id={user.id} own title={t("โปรไฟล์ของฉัน")} top={welcome && <p role="status" className="mb-6 rounded-2xl bg-mint px-4 py-3 font-medium">{t("เข้าใช้ครั้งแรกเรียบร้อย เติมโปรไฟล์ให้เพื่อนรู้จักคุณได้เลย")}</p>}>
      <form action={logout} className="md:hidden">
        <Submit className="bg-ice">{t("ออกจากระบบ")}</Submit>
      </form>
    </ProfileView>
  );
}
