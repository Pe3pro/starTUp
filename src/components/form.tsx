"use client";

import { useFormStatus } from "react-dom";
import type { FormState } from "@/lib/account";

export const INPUT = "mt-1.5 block min-h-14 w-full rounded-2xl border-2 border-line bg-white px-4 py-3 text-lg font-normal placeholder:text-soft/80 focus:border-navy";

export function Field({ label, hint, ...props }: { label: string; hint?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block font-semibold">
      {label}
      <input className={INPUT} {...props} />
      {hint && <span className="mt-1 block text-base leading-normal font-normal text-soft">{hint}</span>}
    </label>
  );
}

export function Submit({ children, className = "bg-navy text-white" }: { children: React.ReactNode; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={`btn max-md:w-full disabled:cursor-wait disabled:opacity-60 ${className}`}>
      {pending ? "กำลังทำรายการ…" : children}
    </button>
  );
}

export function Check({ children, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-ice/55 p-4 leading-normal">
      <input type="checkbox" className="mt-0.5 size-6 flex-none accent-navy" {...props} />
      <span>{children}</span>
    </label>
  );
}

export function Message({ state }: { state: FormState }) {
  if (state.error) return <p role="alert" className="rounded-2xl bg-pink/30 px-4 py-3 font-medium text-danger">{state.error}</p>;
  if (state.ok) return <p role="status" className="rounded-2xl bg-mint px-4 py-3 font-medium">{state.ok}</p>;
  return null;
}
