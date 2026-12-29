"use client";

import { useFormStatus } from "react-dom";
import type { FormState } from "@/lib/account";

export const INPUT = "mt-1 block min-h-12 w-full border-2 border-ink bg-white px-3 py-2 text-base";

export function Field({ label, hint, ...props }: { label: string; hint?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block font-semibold">
      {label}
      <input className={INPUT} {...props} />
      {hint && <span className="mt-1 block text-[15px] font-normal">{hint}</span>}
    </label>
  );
}

export function Submit({ children, className = "bg-forest text-white" }: { children: React.ReactNode; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={`min-h-12 cursor-pointer px-6 font-semibold disabled:cursor-wait disabled:opacity-60 ${className}`}>
      {pending ? "กำลังทำรายการ…" : children}
    </button>
  );
}

export function Message({ state }: { state: FormState }) {
  if (state.error) return <p role="alert" className="border-2 border-[#a3220f] bg-[#fdecea] px-4 py-3 text-[#7a1608]">{state.error}</p>;
  if (state.ok) return <p role="status" className="border-2 border-forest bg-mint px-4 py-3">{state.ok}</p>;
  return null;
}
