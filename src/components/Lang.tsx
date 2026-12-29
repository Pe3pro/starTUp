"use client";

import { useRouter } from "next/navigation";
import { createContext, useContext, useMemo } from "react";
import { createL, type Lang } from "@/lib/i18n";

const Current = createContext<Lang>("th");

export function LangProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return <Current value={lang}>{children}</Current>;
}

export function useL() {
  const lang = useContext(Current);
  return useMemo(() => createL(lang), [lang]);
}

/** ปุ่มบอกภาษาที่จะเปลี่ยนไป สิ่งที่กรอกค้างในฟอร์มไม่หาย */
export function LangSwitch() {
  const router = useRouter();
  const en = useContext(Current) === "en";
  return (
    <button
      type="button"
      lang={en ? "th" : "en"}
      aria-label={en ? "เปลี่ยนเป็นภาษาไทย" : "Switch to English"}
      onClick={() => {
        document.cookie = `lang=${en ? "th" : "en"}; path=/; max-age=31536000; samesite=lax`;
        router.refresh();
      }}
      className="ml-auto min-h-11 min-w-11 cursor-pointer md:ml-0 rounded-full bg-ice transition-colors hover:bg-pink/45 px-3 text-base font-semibold"
    >
      {en ? "ไทย" : "EN"}
    </button>
  );
}
