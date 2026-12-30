"use client";

import { startTransition, useActionState, useEffect, useRef } from "react";
import type { FormState } from "@/lib/account";
import { shrinkPhotos } from "@/lib/shrink";
import { Message } from "./form";import { useL } from "@/components/Lang";


type Props = {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  submit: string;
  submitClass?: string;
  /** ถามก่อนทำ สำหรับสิ่งที่ย้อนไม่ได้ */
  ask?: string;
  className?: string;
  children?: React.ReactNode;
};

/** ฟอร์มที่ไม่ล้างสิ่งที่กรอกไว้เมื่อส่งไม่ผ่าน */
export function ActionForm({ action, submit, submitClass = "bg-navy text-white", ask, className = "flex flex-col gap-5", children }: Props) {
  const { t } = useL();
  const [state, run, pending] = useActionState(async (previous: FormState, data: FormData): Promise<FormState> => {
    try {
      await shrinkPhotos(data);
    } catch {
      return { error: t("เปิดรูปนี้ไม่ได้ เลือกรูป JPG, PNG หรือ WebP") };
    }
    return action(previous, data);
  }, {});
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok) form.current?.reset();
  }, [state]);
  return (
    <form
      ref={form}
      action={run}
      className={className}
      onSubmit={(e) => {
        e.preventDefault();
        if (pending || (ask && !window.confirm(ask))) return;
        const data = new FormData(e.currentTarget);
        startTransition(() => run(data));
      }}
    >
      {children}
      <Message state={state} />
      <button type="submit" disabled={pending} className={`btn max-md:w-full disabled:cursor-wait disabled:opacity-60 ${submitClass}`}>
        {pending ? t("กำลังทำรายการ…") : submit}
      </button>
    </form>
  );
}
