import { notFound } from "next/navigation";
import { ProfileView } from "@/components/ProfileView";
import { isUuid } from "@/lib/format";
import { getL, pageTitle } from "@/lib/lang";

export const generateMetadata = pageTitle("โปรไฟล์");

export default async function Profile({ params }: { params: Promise<{ id: string }> }) {
  const { t } = await getL();
  const { id } = await params;
  if (!isUuid(id)) notFound();
  return <ProfileView id={id} own={false} title={t("โปรไฟล์")} />;
}
