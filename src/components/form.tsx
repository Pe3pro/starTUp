"use client";

import { useFormStatus } from "react-dom";
import type { FormState } from "@/lib/account";
import { useL } from "@/components/Lang";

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

export function Area({ label, hint, ...props }: { label: string; hint?: string } & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <label className="block font-semibold">
      {label}
      <textarea rows={4} className={INPUT} {...props} />
      {hint && <span className="mt-1 block text-base leading-normal font-normal text-soft">{hint}</span>}
    </label>
  );
}

export function Select({ label, options, empty, ...props }: { label: string; options: string[]; empty: string } & React.SelectHTMLAttributes<HTMLSelectElement>) {
  const { t } = useL();
  return (
    <label className="block font-semibold">
      {label}
      <select className={INPUT} defaultValue="" {...props}>
        <option value="">{empty}</option>
        {options.map((o) => <option key={o} value={o}>{t(o)}</option>)}
      </select>
    </label>
  );
}

export function Submit({ children, className = "bg-navy text-white" }: { children: React.ReactNode; className?: string }) {
  const { t } = useL();
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={`btn max-md:w-full disabled:cursor-wait disabled:opacity-60 ${className}`}>
      {pending ? t("กำลังทำรายการ…") : children}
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
  const { t } = useL();
  if (state.error) return <p role="alert" className="animate-reveal rounded-2xl bg-pink/30 px-4 py-3 font-medium text-danger">{t(state.error)}</p>;
  if (state.ok) return <p role="status" className="animate-reveal rounded-2xl bg-mint px-4 py-3 font-medium">{t(state.ok)}</p>;
  return null;
}
