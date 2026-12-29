"use client";

import { useL } from "@/components/Lang";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const { t } = useL();
  return (
    <main className="grid flex-1 place-content-center justify-items-center bg-ice px-5 py-16 text-center">
      <h1 className="font-display text-3xl leading-snug md:text-4xl">{t("โหลดหน้านี้ไม่สำเร็จ")}</h1>
      <p className="mt-3">{t("ลองใหม่อีกครั้ง ถ้ายังไม่ได้ ให้รอสักครู่แล้วเปิดหน้านี้ใหม่")}</p>
      <button type="button" onClick={reset} className="btn mt-6 bg-navy text-white">{t("ลองใหม่")}</button>
    </main>
  );
}
