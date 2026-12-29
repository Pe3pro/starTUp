"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "./icons";

const SECTIONS: { href: string; label: string; icon: IconName }[] = [
  { href: "/projects", label: "หาทีม", icon: "team" },
  { href: "/jobs", label: "หางาน", icon: "work" },
  { href: "/borrow", label: "ยืมของ", icon: "camera" },
];

// หน้าย่อย เช่น /jobs/123 ยังถือว่าอยู่ในหมวดเดิม
const inSection = (path: string, href: string) => path === href || (href !== "/" && path.startsWith(`${href}/`));

/** เมนูบนของจอกว้าง */
export function TopNav() {
  const path = usePathname();
  return (
    <nav aria-label="เมนูหลัก" className="ml-auto hidden gap-1 font-medium md:flex">
      {SECTIONS.map((s) => (
        <Link key={s.href} href={s.href} aria-current={inSection(path, s.href) ? "page" : undefined} className="inline-flex min-h-11 items-center rounded-full px-4 hover:bg-ice aria-[current=page]:bg-ice">
          {s.label}
        </Link>
      ))}
    </nav>
  );
}

/** เมนูล่างของมือถือ อยู่ในระยะนิ้วโป้งทุกหน้า */
export function BottomNav({ signedIn }: { signedIn: boolean }) {
  const path = usePathname();
  const items = [
    { href: "/", label: "หน้าแรก", icon: "home" as const },
    ...SECTIONS,
    signedIn ? { href: "/me", label: "โปรไฟล์", icon: "user" as const } : { href: "/login", label: "เข้าระบบ", icon: "user" as const },
  ];
  return (
    <nav aria-label="เมนูหลัก" className="fixed inset-x-0 bottom-0 z-20 rounded-t-3xl bg-white px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-4px_24px_rgb(14_40_135/0.14)] md:hidden">
      <ul className="mx-auto grid max-w-md grid-cols-5">
        {items.map((i) => (
          <li key={i.href}>
            <Link href={i.href} aria-current={inSection(path, i.href) ? "page" : undefined} className="group flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-2xl text-[13px] leading-tight font-medium whitespace-nowrap text-soft aria-[current=page]:font-semibold aria-[current=page]:text-ink">
              <span className="grid h-8 w-14 place-items-center rounded-full group-aria-[current=page]:bg-mint">
                <Icon name={i.icon} />
              </span>
              {i.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
