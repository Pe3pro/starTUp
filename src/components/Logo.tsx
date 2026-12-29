import Link from "next/link";

export function Logo({ accent = "text-tangerine", tu = "text-pink" }: { accent?: string; tu?: string }) {
  return (
    <Link href="/" aria-label="starTUp หน้าแรก" className="inline-flex min-h-11 items-center gap-2 text-2xl font-bold">
      <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" className={accent}>
        <path d="M12 2l2.9 6.2 6.6.8-4.9 4.6 1.3 6.6L12 16.9 6.1 20.2l1.3-6.6L2.5 9l6.6-.8z" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      </svg>
      <span>
        star<span className={tu}>TU</span>p
      </span>
    </Link>
  );
}
