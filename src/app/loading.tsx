"use client";

import { useL } from "@/components/Lang";

export default function Loading() {
  const { t } = useL();
  return (
    <div role="status" className="grid min-h-screen place-items-center px-5">
      <p className="animate-pulse text-xl font-semibold text-navy motion-reduce:animate-none">{t("กำลังโหลด…")}</p>
    </div>
  );
}
