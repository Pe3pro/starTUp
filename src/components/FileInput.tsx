"use client";

import { useEffect, useRef, useState } from "react";
import { useL } from "@/components/Lang";
import { RESUME_TYPES, resumeProblem } from "@/lib/resume";

/** แนบ CV หนึ่งไฟล์ ตรวจชนิดและขนาดก่อนส่ง */
export function FileInput({ label, name, hint }: { label: string; name: string; hint: string }) {
  const { t } = useL();
  const input = useRef<HTMLInputElement>(null);
  const [chosen, setChosen] = useState("");
  const [error, setError] = useState("");

  function clear() {
    if (input.current) input.current.value = "";
    setChosen("");
  }
  function pick() {
    const file = input.current?.files?.[0];
    const problem = file ? resumeProblem(file) : null;
    setError(problem ?? "");
    if (!file || problem) clear();
    else setChosen(file.name);
  }
  useEffect(() => {
    // เผื่อเลือกไฟล์ไว้ก่อนที่หน้าเว็บจะโหลดเสร็จ
    if (input.current?.files?.length) pick();
    const form = input.current?.form;
    const reset = () => setChosen("");
    form?.addEventListener("reset", reset);
    return () => form?.removeEventListener("reset", reset);
  }, []);

  return (
    <div>
      <label className="block cursor-pointer font-semibold">
        {label}
        <span className={`mt-1.5 flex min-h-14 items-center rounded-2xl border-2 border-line bg-white px-4 py-3 leading-snug has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-navy ${chosen ? "" : "border-dashed"}`}>
          <input ref={input} type="file" name={name} accept={Object.keys(RESUME_TYPES).map((x) => `.${x}`).join(",")} onChange={pick} className="sr-only" />
          <span className="min-w-0 [overflow-wrap:anywhere]">{chosen || t("เลือกไฟล์")}</span>
        </span>
      </label>
      {chosen && <button type="button" onClick={clear} className="inline-flex min-h-11 cursor-pointer items-center font-semibold text-danger underline underline-offset-4">{t("เอาไฟล์ออก")}</button>}
      {error && <p role="alert" className="mt-1 font-medium text-danger">{t(error)}</p>}
      <p className="mt-1 text-base leading-normal text-soft">{hint}</p>
    </div>
  );
}
