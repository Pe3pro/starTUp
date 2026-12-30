"use client";

import { useEffect, useRef, useState } from "react";
import { useL } from "@/components/Lang";


/** เลือกและดูตัวอย่างรูป ส่วนการย่อรูปทำตอนส่งฟอร์มใน ActionForm */
export function PhotoInput({ label, hint, current }: { label: string; hint?: string; current?: string }) {
  const { t } = useL();
  const input = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  useEffect(() => () => URL.revokeObjectURL(preview), [preview]);
  useEffect(() => {
    const form = input.current?.form;
    const clear = () => setPreview("");
    form?.addEventListener("reset", clear);
    return () => form?.removeEventListener("reset", clear);
  }, []);

  function pick() {
    const file = input.current?.files?.[0];
    setError("");
    setPreview(file ? URL.createObjectURL(file) : "");
  }
  // เผื่อเลือกรูปไว้ก่อนที่หน้าเว็บจะโหลดเสร็จ
  useEffect(() => {
    if (input.current?.files?.length) pick();
  }, []);

  function unreadable() {
    if (input.current) input.current.value = "";
    setPreview("");
    setError(t("เปิดรูปนี้ไม่ได้ เลือกรูป JPG, PNG หรือ WebP"));
  }

  return (
    <label className="block cursor-pointer font-semibold">
      {label}
      <span className="mt-1.5 grid min-h-36 place-items-center overflow-hidden rounded-2xl border-2 border-dashed border-line bg-ice/40 text-center has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-navy">
        <input ref={input} type="file" name="photo" accept="image/jpeg,image/png,image/webp" onChange={pick} className="sr-only" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {preview || current ? <img src={preview || current} onError={preview ? unreadable : undefined} alt={t("รูปที่เลือก")} className="max-h-80 w-full object-contain" /> : <span className="p-4">{t("ถ่ายรูปหรือเลือกรูป")}</span>}
      </span>
      {hint && <span className="mt-1 block text-base leading-normal font-normal text-soft">{hint}</span>}
      {error && <span role="alert" className="mt-1 block font-medium text-danger">{error}</span>}
    </label>
  );
}
