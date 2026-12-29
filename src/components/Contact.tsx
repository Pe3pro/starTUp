import { getL } from "@/lib/lang";

export type ContactRow = { user_id: string; line_id: string; phone: string; other: string };

/** ช่องทางติดต่อของอีกฝ่าย ฐานข้อมูลส่งมาให้เฉพาะเมื่อตกลงกันแล้ว */
export async function Contact({ contact }: { contact?: ContactRow }) {
  const { t } = await getL();
  if (!contact) return null;
  const rows = [["LINE", contact.line_id], [t("โทร"), contact.phone], [t("ช่องทางอื่น"), contact.other]].filter(([, v]) => v);
  return (
    <div className="rounded-2xl bg-mint/40 p-4 leading-normal [overflow-wrap:anywhere]">
      <p className="font-semibold">{t("ช่องทางติดต่อ")}</p>
      {rows.length ? rows.map(([k, v]) => <p key={k}>{k}: {k === "โทร" ? <a href={`tel:${v.replace(/[^\d+]/g, "")}`} className="inline-flex min-h-11 items-center underline underline-offset-4">{v}</a> : v}</p>) : <p>{t("อีกฝ่ายยังไม่ได้ใส่ช่องทางติดต่อในโปรไฟล์")}</p>}
    </div>
  );
}
