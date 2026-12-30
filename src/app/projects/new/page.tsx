import { ActionForm } from "@/components/ActionForm";
import { Area, Field, Select } from "@/components/form";
import { Page } from "@/components/Page";
import { PhotoInput } from "@/components/PhotoInput";
import { LookingFields } from "@/components/PostExtras";
import { PostTypes } from "@/components/PostTypes";
import { createProject } from "@/lib/actions/posts";
import { requireStudent } from "@/lib/auth";
import { param, today } from "@/lib/format";
import { PROJECT_CATEGORIES } from "@/lib/options";
import { getL, pageTitle } from "@/lib/lang";

export const generateMetadata = pageTitle("โพสต์ไอเดีย");

export default async function NewProject({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { t } = await getL();
  await requireStudent();
  const category = param(await searchParams, "category");
  return (
    <Page title={t("ฉันกำลังหา")}>
      <PostTypes current="team" />
      <ActionForm action={createProject} submit={t("โพสต์ แล้วไปเพิ่มตำแหน่ง")}>
        <Field label={t("ชื่อโปรเจกต์")} name="title" required maxLength={100} placeholder={t("เช่น ทีมแข่งแผนธุรกิจ")} />
        <Area label={t("อยากทำอะไร")} name="details" required maxLength={3000} rows={6} />
        <PhotoInput label={t("รูปหน้าปก (ไม่บังคับ)")} hint={t("รูปนี้จะขึ้นบนการ์ดในหน้า “ฉันอยากเข้าร่วม”")} />
        <LookingFields />
        <Select label={t("หมวด")} name="category" required options={PROJECT_CATEGORIES} defaultValue={PROJECT_CATEGORIES.includes(category) ? category : ""} empty={t("เลือกหมวด")} />
        <div className="grid gap-5 md:grid-cols-2">
          <Field label={t("วันเริ่ม")} name="starts_on" type="date" required />
          <Field label={t("วันสิ้นสุด")} name="ends_on" type="date" required min={today()} />
        </div>
      </ActionForm>
    </Page>
  );
}
