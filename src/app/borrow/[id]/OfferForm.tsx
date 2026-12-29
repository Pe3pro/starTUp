"use client";

import { useState } from "react";
import { ActionForm } from "@/components/ActionForm";
import { Area, Field, INPUT } from "@/components/form";
import { PhotoInput } from "@/components/PhotoInput";
import { makeOffer } from "@/lib/actions/loans";
import { useL } from "@/components/Lang";

export function OfferForm({ requestId, budget, items }: { requestId: string; budget: number; items: { id: string; name: string }[] }) {
  const { baht, t } = useL();
  const [item, setItem] = useState("");
  const [fee, setFee] = useState("");
  return (
    <ActionForm action={makeOffer.bind(null, requestId)} submit={t("ส่งข้อเสนอ")}>
      {items.length > 0 && (
        <label className="block font-semibold">
          {t("ของที่จะให้ยืม")}
          <select name="item_id" value={item} onChange={(e) => setItem(e.target.value)} className={INPUT}>
            <option value="">{t("ของชิ้นใหม่")}</option>
            {items.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
          </select>
        </label>
      )}
      {!item && (
        <>
          <Field label={t("ชื่อของ")} name="name" required maxLength={100} placeholder={t("เช่น ลำโพง JBL พร้อมสายชาร์จ")} />
          <PhotoInput label={t("รูปของ")} />
          <Area label={t("สภาพของ")} name="condition" required maxLength={500} rows={3} placeholder={t("รอยหรือตำหนิที่มีอยู่แล้ว")} />
          <Field label={t("มูลค่าของ (บาท)")} name="value" type="number" inputMode="numeric" required min={1} max={10000000} hint={t("ค่าปรับรวมทุกกรณีจะไม่เกินมูลค่านี้")} />
        </>
      )}
      <Field label={t("ค่ายืมรวม (บาท)")} name="fee" type="number" inputMode="numeric" required min={0} max={1000000} value={fee} onChange={(e) => setFee(e.target.value)} hint={Number(fee) > budget ? t("เกินงบที่ตั้งไว้ ยังส่งได้ แต่จะมีป้ายบอกคนยืม") : t("งบที่ตั้งไว้ {0} ให้ยืมฟรีใส่ 0", baht(budget))} />
      <Field label={t("ค่าปรับถ้าคืนช้า (บาทต่อวัน)")} name="late_fee" type="number" inputMode="numeric" required min={0} max={1000000} hint={t("ไม่คิดใส่ 0")} />
      <Field label={t("จุดนัดรับ")} name="meet_place" required maxLength={200} placeholder={t("เช่น หน้าตึก SC")} />
    </ActionForm>
  );
}
