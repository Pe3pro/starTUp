import { ActionForm } from "@/components/ActionForm";
import { Area, Field, Select } from "@/components/form";
import { Page } from "@/components/Page";
import { PhotoInput } from "@/components/PhotoInput";
import { LookingFields } from "@/components/PostExtras";
import { PostTypes } from "@/components/PostTypes";
import { createJob } from "@/lib/actions/posts";
import { requireStudent } from "@/lib/auth";
import { param, today } from "@/lib/format";
import { JOB_CATEGORIES } from "@/lib/options";
import { getL, pageTitle } from "@/lib/lang";

export const generateMetadata = pageTitle("โพสต์หาคน");

const RADIO = "flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl bg-ice/55 px-4 font-medium has-checked:bg-mint";

export default async function NewJob({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { t } = await getL();
  await requireStudent();
  const category = param(await searchParams, "category");
  return (
    <Page title={t("ฉันกำลังหา")}>
      <PostTypes current="crew" />
      <ActionForm action={createJob} submit={t("โพสต์งาน")} className="group flex flex-col gap-5">
        <Field label={t("ชื่องาน")} name="role" required maxLength={80} placeholder={t("เช่น สตาฟงานเปิดโลกชมรม")} />
        <Select label={t("ประเภทงาน")} name="category" required options={JOB_CATEGORIES} defaultValue={JOB_CATEGORIES.includes(category) ? category : ""} empty={t("เลือกประเภท")} />
        <Area label={t("รายละเอียด")} name="details" required maxLength={2000} rows={5} />
        <PhotoInput label={t("รูปหน้าปก (ไม่บังคับ)")} hint={t("รูปนี้จะขึ้นบนการ์ดในหน้า “ฉันอยากเข้าร่วม”")} />
        <LookingFields />
        <Field label={t("รับกี่คน")} name="headcount" type="number" inputMode="numeric" required min={1} max={50} defaultValue={1} />
        <Field label={t("วันทำงาน")} name="work_on" type="date" required min={today()} />
        <Field label={t("สถานที่")} name="place" required maxLength={120} placeholder={t("เช่น มธ. รังสิต")} />
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-1.5 font-semibold">{t("ค่าตอบแทน")}</legend>
          <label className={RADIO}><input type="radio" name="paid" value="yes" required className="size-6 accent-navy" />{t("มีค่าจ้าง")}</label>
          <label className={RADIO}><input type="radio" name="paid" value="no" required className="size-6 accent-navy" />{t("ไม่มีค่าจ้าง ได้ประสบการณ์หรือผลงาน")}</label>
          <div className="hidden group-has-[[value=yes]:checked]:block">
            <Field label={t("ค่าจ้างต่อคน (บาท)")} name="pay" type="number" inputMode="numeric" min={1} max={1000000} />
          </div>
        </fieldset>
      </ActionForm>
    </Page>
  );
}
