"use client";

import { useId, useState } from "react";
import { useL } from "@/components/Lang";
import { INPUT } from "./form";

const split = (text: string) => text.split(/[,\n]/).map((s) => s.trim()).filter(Boolean);

/** พิมพ์ tag เองได้ กด Enter จุลภาค หรือปุ่มเพิ่ม ส่งไปกับฟอร์มเป็นข้อความคั่นด้วยจุลภาค */
export function TagInput({ label, name, hint, placeholder, initial = [], max, tone = "bg-mint" }: { label: string; name: string; hint?: string; placeholder?: string; initial?: string[]; max: number; tone?: string }) {
  const { t } = useL();
  const id = useId();
  const [tags, setTags] = useState(initial);
  const [draft, setDraft] = useState("");
  const full = tags.length >= max;

  const merge = (text: string) => [...new Set([...tags, ...split(text)])].slice(0, max);
  function add(text: string) {
    setTags(merge(text));
    setDraft("");
  }

  return (
    <div>
      <label htmlFor={id} className="block font-semibold">{label}</label>
      {/* รวมคำที่พิมพ์ค้างไว้ด้วย เผื่อกดบันทึกโดยยังไม่ได้กดเพิ่ม */}
      <input type="hidden" name={name} value={merge(draft).join(",")} />
      <div className="flex items-end gap-2">
        <input
          id={id}
          value={draft}
          disabled={full}
          maxLength={40}
          enterKeyHint="done"
          autoComplete="off"
          aria-describedby={`${id}-hint`}
          placeholder={full ? t("ครบ {0} tag แล้ว", max) : placeholder}
          onChange={(e) => (/[,\n]/.test(e.target.value) ? add(e.target.value) : setDraft(e.target.value))}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.nativeEvent.isComposing) {
              e.preventDefault();
              add(draft);
            } else if (e.key === "Backspace" && !draft && tags.length) setTags(tags.slice(0, -1));
          }}
          className={`${INPUT} min-w-0 flex-1`}
        />
        <button type="button" onClick={() => add(draft)} disabled={!draft.trim()} className="btn min-h-14 flex-none bg-ice px-5 disabled:cursor-default disabled:opacity-50">{t("เพิ่ม")}</button>
      </div>
      {tags.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2">
          {tags.map((tag) => (
            <li key={tag} className="max-w-full">
              <button type="button" onClick={() => setTags(tags.filter((x) => x !== tag))} aria-label={t("ลบ {0}", tag)} className={`inline-flex min-h-11 max-w-full cursor-pointer items-center gap-2 rounded-full py-1 pr-3 pl-4 text-left leading-snug font-medium [overflow-wrap:anywhere] ${tone}`}>
                {tag}
                <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" className="size-4 flex-none"><path d="M6 6l12 12M18 6L6 18" /></svg>
              </button>
            </li>
          ))}
        </ul>
      )}
      <p id={`${id}-hint`} className="mt-1 text-base leading-normal text-soft">{hint ?? t("พิมพ์แล้วกดเพิ่ม ใส่ได้ไม่เกิน {0} tag", max)}</p>
    </div>
  );
}
