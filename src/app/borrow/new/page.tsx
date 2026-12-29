import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm } from "@/components/ActionForm";
import { Area, Field, Select } from "@/components/form";
import { Page } from "@/components/Page";
import { createRequest } from "@/lib/actions/loans";
import { requireStudent } from "@/lib/auth";
import { isUuid, param, today } from "@/lib/format";
import { GEAR_CATEGORIES } from "@/lib/options";

export const metadata = { title: "โพสต์หาของ · starTUp" };

export default async function NewRequest({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { user, supabase } = await requireStudent();
  const projectId = param(await searchParams, "project");
  let project: { title: string; starts_on: string; ends_on: string } | null = null;
  if (projectId) {
    if (!isUuid(projectId)) notFound();
    const { data } = await supabase.from("projects").select("title, starts_on, ends_on").eq("id", projectId).eq("owner_id", user.id).eq("closed", false).maybeSingle();
    if (!data) notFound();
    project = data;
  }
  const { data: owing } = await supabase.from("loans").select("id").eq("borrower_id", user.id).eq("status", "owing").limit(1).maybeSingle();

  return (
    <Page title="โพสต์หาของ">
      {owing ? (
        <div className="rounded-3xl bg-pink/40 p-5">
          <p className="font-semibold">คุณยังค้างค่าปรับอยู่ จึงโพสต์หาของใหม่ไม่ได้</p>
          <p className="mt-1">จ่ายค่าปรับแล้วให้เจ้าของกดยืนยันว่าได้รับเงิน</p>
          <Link href={`/loans/${owing.id}`} className="btn mt-4 w-full bg-navy text-white">ดูรายการที่ค้าง</Link>
        </div>
      ) : (
        <ActionForm action={createRequest.bind(null, project ? projectId : null)} submit="โพสต์หาของ">
          {project && <p className="rounded-2xl bg-ice/55 p-4">สำหรับโปรเจกต์ <strong>{project.title}</strong></p>}
          <Field label="อยากยืมอะไร" name="title" required maxLength={100} placeholder="เช่น กล้อง Sony A7 III" />
          <Select label="หมวด" name="category" required options={GEAR_CATEGORIES} empty="เลือกหมวด" />
          <Field label="จำนวน" name="quantity" type="number" inputMode="numeric" required min={1} max={100} defaultValue={1} />
          <div className="grid gap-5 md:grid-cols-2">
            <Field label="วันรับของ" name="starts_on" type="date" required min={today()} />
            <Field label="วันคืนของ" name="ends_on" type="date" required min={today()} />
          </div>
          <Field label="งบค่ายืมรวม (บาท)" name="budget" type="number" inputMode="numeric" required min={0} max={1000000} hint="ขอยืมฟรีใส่ 0" />
          <Area label="รายละเอียด (ไม่บังคับ)" name="details" maxLength={2000} placeholder="เอาไปใช้ทำอะไร ต้องมีอะไรมาด้วย" />
        </ActionForm>
      )}
    </Page>
  );
}
