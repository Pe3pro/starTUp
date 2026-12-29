import Link from "next/link";
import { getL } from "@/lib/lang";

export async function Logo({ accent = "text-coral" }: { accent?: string }) {
  const { t } = await getL();
  return (
    <Link href="/" aria-label={t("starTUp หน้าแรก")} className="inline-flex min-h-11 items-center gap-1.5 font-display font-semibold text-2xl">
      <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" className={accent}>
        <path d="M12 2l2.9 6.2 6.6.8-4.9 4.6 1.3 6.6L12 16.9 6.1 20.2l1.3-6.6L2.5 9l6.6-.8z" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      </svg>
      <span>
        starTUp
      </span>
    </Link>
  );
}
