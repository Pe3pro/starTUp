import { ActionForm } from "@/components/ActionForm";
import { Area, Field, Select } from "@/components/form";
import { Page } from "@/components/Page";
import { createJob } from "@/lib/actions/posts";
import { requireStudent } from "@/lib/auth";
import { today } from "@/lib/format";
import { JOB_CATEGORIES } from "@/lib/options";

export const metadata = { title: "โพสต์หาคน · starTUp" };

const RADIO = "flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl bg-ice/55 px-4 font-medium has-checked:bg-mint";

export default async function NewJob() {
  await requireStudent();
  return (
    <Page title="โพสต์หาคน">
      <ActionForm action={createJob} submit="โพสต์งาน" className="group flex flex-col gap-5">
        <Field label="ชื่องาน" name="role" required maxLength={80} placeholder="เช่น นักแสดงหนังสั้น" />
        <Select label="ประเภทงาน" name="category" required options={JOB_CATEGORIES} empty="เลือกประเภท" />
        <Area label="รายละเอียด" name="details" required maxLength={2000} rows={5} />
        <Field label="รับกี่คน" name="headcount" type="number" inputMode="numeric" required min={1} max={50} defaultValue={1} />
        <Field label="วันทำงาน" name="work_on" type="date" required min={today()} />
        <Field label="สถานที่" name="place" required maxLength={120} placeholder="เช่น มธ. รังสิต" />
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-1.5 font-semibold">ค่าตอบแทน</legend>
          <label className={RADIO}><input type="radio" name="paid" value="yes" required className="size-6 accent-navy" />มีค่าจ้าง</label>
          <label className={RADIO}><input type="radio" name="paid" value="no" required className="size-6 accent-navy" />ได้ผลงานเก็บพอร์ตอย่างเดียว</label>
          <div className="hidden group-has-[[value=yes]:checked]:block">
            <Field label="ค่าจ้างต่อคน (บาท)" name="pay" type="number" inputMode="numeric" min={1} max={1000000} />
          </div>
        </fieldset>
      </ActionForm>
    </Page>
  );
}
