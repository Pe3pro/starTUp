"use client";

import { useEffect, useRef, useState } from "react";

const MAX_SIDE = 1600;

/** ย่อรูปก่อนส่ง ประหยัดเน็ต และตัดตำแหน่ง GPS ที่ติดมากับรูปออก */
async function shrink(file: File) {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.82));
  return blob && new File([blob], "photo.jpg", { type: "image/jpeg" });
}

export function PhotoInput({ label, hint }: { label: string; hint?: string }) {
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

  async function pick() {
    const el = input.current!;
    const file = el.files?.[0];
    setError("");
    setPreview("");
    if (!file) return;
    try {
      const small = await shrink(file);
      if (!small || el.files?.[0] !== file) return;
      const box = new DataTransfer();
      box.items.add(small);
      el.files = box.files;
      setPreview(URL.createObjectURL(small));
    } catch {
      el.value = "";
      setError("เปิดรูปนี้ไม่ได้ เลือกรูป JPG, PNG หรือ WebP");
    }
  }

  return (
    <label className="block cursor-pointer font-semibold">
      {label}
      <span className="mt-1.5 grid min-h-36 place-items-center overflow-hidden rounded-2xl border-2 border-dashed border-line bg-ice/40 text-center has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-navy">
        <input ref={input} type="file" name="photo" accept="image/jpeg,image/png,image/webp" onChange={pick} className="sr-only" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {preview ? <img src={preview} alt="รูปที่เลือก" className="max-h-80 w-full object-contain" /> : <span className="p-4">ถ่ายรูปหรือเลือกรูป</span>}
      </span>
      {hint && <span className="mt-1 block text-base leading-normal font-normal text-soft">{hint}</span>}
      {error && <span role="alert" className="mt-1 block font-medium text-danger">{error}</span>}
    </label>
  );
}
