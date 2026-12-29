import { notFound } from "next/navigation";
import { Page } from "@/components/Page";
import { requireStudent } from "@/lib/auth";

export const metadata = { title: "โปรไฟล์ · starTUp" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// ไม่ดึงช่องทางติดต่อมาที่หน้านี้
export default async function Profile({ params }: { params: Promise<{ id: string }> }) {
  const { supabase } = await requireStudent();
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const { data, error } = await supabase.from("profiles").select("display_name, faculty, bio, skills, portfolio_url").eq("id", id).maybeSingle();
  if (error) throw new Error("load_profile_failed");
  if (!data) notFound();

  return (
    <Page title={data.display_name}>
      <div className="flex flex-col gap-5 [overflow-wrap:anywhere]">
        {data.faculty && <p className="font-semibold">{data.faculty}</p>}
        <p className="whitespace-pre-line">{data.bio || "ยังไม่ได้เขียนแนะนำตัว"}</p>
        {data.skills.length > 0 ? (
          <ul aria-label="ทักษะ" className="flex flex-wrap gap-2">
            {data.skills.map((s: string) => <li key={s} className="bg-mint px-3 py-1">{s}</li>)}
          </ul>
        ) : (
          <p>ยังไม่ได้ใส่ทักษะ</p>
        )}
        {data.portfolio_url && (
          <a href={data.portfolio_url} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex min-h-11 items-center font-semibold underline">ดูผลงาน: {data.portfolio_url}</a>
        )}
      </div>
    </Page>
  );
}
