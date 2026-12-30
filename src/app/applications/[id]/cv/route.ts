import { requireStudent } from "@/lib/auth";
import { isUuid } from "@/lib/format";
import { resumeType } from "@/lib/resume";
import { createAdminClient } from "@/lib/supabase/admin";

const refuse = (status: number) => new Response(null, { status, headers: { "Cache-Control": "no-store" } });

/** ส่ง CV ให้คนสมัครกับเจ้าของโพสต์ ตรวจสิทธิ์และสถานะใบสมัครทุกครั้งที่กด จึงไม่มีลิงก์ที่ใช้ต่อได้หลังปฏิเสธ */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isUuid(id)) return refuse(404);
  const { supabase } = await requireStudent();
  // RLS ให้เห็นใบสมัครเฉพาะคนสมัครกับเจ้าของโพสต์
  const { data } = await supabase.from("applications").select("file_path, file_name").eq("id", id).in("status", ["pending", "accepted"]).maybeSingle();
  const kind = data?.file_path && resumeType(data.file_path);
  if (!kind) return refuse(404);

  const file = await createAdminClient()?.storage.from("resumes").download(data.file_path);
  if (!file?.data) {
    console.error(`resume: ${file?.error?.message ?? "ยังไม่ได้ตั้ง SUPABASE_SECRET_KEY"}`);
    return refuse(502);
  }
  const name = encodeURIComponent(data.file_name).replace(/['()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
  return new Response(file.data, {
    headers: {
      "Content-Type": kind.type,
      "Content-Disposition": `attachment; filename="cv.${kind.ext}"; filename*=UTF-8''${name}`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
}
