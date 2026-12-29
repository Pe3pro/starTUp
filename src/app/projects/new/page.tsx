import { ActionForm } from "@/components/ActionForm";
import { Area, Field, Select } from "@/components/form";
import { Page } from "@/components/Page";
import { createProject } from "@/lib/actions/posts";
import { requireStudent } from "@/lib/auth";
import { today } from "@/lib/format";
import { PROJECT_CATEGORIES } from "@/lib/options";

export const metadata = { title: "โพสต์ไอเดีย · starTUp" };

export default async function NewProject() {
  await requireStudent();
  return (
    <Page title="โพสต์ไอเดีย">
      <ActionForm action={createProject} submit="โพสต์ แล้วไปเพิ่มตำแหน่ง">
        <Field label="ชื่อโปรเจกต์" name="title" required maxLength={100} placeholder="เช่น หนังสั้นส่งประกวด" />
        <Area label="อยากทำอะไร" name="details" required maxLength={3000} rows={6} />
        <Select label="หมวด" name="category" required options={PROJECT_CATEGORIES} empty="เลือกหมวด" />
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="วันเริ่ม" name="starts_on" type="date" required />
          <Field label="วันสิ้นสุด" name="ends_on" type="date" required min={today()} />
        </div>
      </ActionForm>
    </Page>
  );
}
