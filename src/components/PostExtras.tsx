import { editPost } from "@/lib/actions/posts";
import { getL } from "@/lib/lang";
import { ActionForm } from "./ActionForm";
import { Area } from "./form";
import { PhotoInput } from "./PhotoInput";
import { TagInput } from "./TagInput";

/** tag กับคำอธิบายว่ามองหาคนแบบไหน ใช้ทั้งในโพสต์และโปรไฟล์ */
export async function LookingFields({ tags, note }: { tags?: string[]; note?: string }) {
  const { t } = await getL();
  return (
    <>
      <TagInput label={t("กำลังมองหา")} name="looking_for" max={10} tone="bg-pink/55" initial={tags} placeholder={t("เช่น คนทำสไลด์")} />
      <Area label={t("มองหาคนแบบไหน")} name="looking_note" maxLength={500} rows={3} defaultValue={note} placeholder={t("เช่น ว่างช่วงเย็น คุยงานตรงๆ ไม่ต้องมีประสบการณ์")} />
    </>
  );
}

/** เจ้าของเพิ่มหรือเปลี่ยนรูปและ tag หลังโพสต์แล้ว */
export async function EditPost({ table, id, photo, tags, note }: { table: "projects" | "openings" | "gear_requests"; id: string; photo?: string; tags?: string[]; note?: string }) {
  const { t } = await getL();
  const people = table !== "gear_requests";
  return (
    <details className="rounded-3xl border-2 border-dashed border-line px-5 py-3">
      <summary className="flex min-h-11 cursor-pointer items-center font-semibold">{people ? t("แก้รูปและคนที่มองหา") : photo ? t("เปลี่ยนรูป") : t("เพิ่มรูป")}</summary>
      <ActionForm action={editPost.bind(null, table, id)} submit={t("บันทึก")} className="my-3 flex flex-col gap-5">
        <PhotoInput label={t("รูปหน้าปก")} current={photo} />
        {people && <LookingFields tags={tags} note={note} />}
      </ActionForm>
    </details>
  );
}
