"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "./icons";
import { useL } from "@/components/Lang";

const SECTIONS: { href: string; label: string; short: string; icon: IconName }[] = [
  { href: "/projects/new", label: "ฉันกำลังหา", short: "กำลังหา", icon: "plus" },
  { href: "/join", label: "ฉันอยากเข้าร่วม", short: "เข้าร่วม", icon: "team" },
];

// ฟอร์มโพสต์ทั้งสามแบบเป็นเมนูเดียวกัน ส่วนหน้าของแต่ละโพสต์นับเป็น "เข้าร่วม"
const menuOf = (path: string) => (/^\/(projects|jobs|borrow)\/new$/.test(path) ? "/projects/new" : /^\/(join|projects|jobs|borrow)(\/|$)/.test(path) ? "/join" : path.startsWith("/me/") ? "/me" : path);

/** เมนูบนของจอกว้าง */
export function TopNav() {
  const { t } = useL();
  const path = usePathname();
  return (
    <nav aria-label={t("เมนูหลัก")} className="ml-auto hidden gap-1 font-medium md:flex">
      {SECTIONS.map((s) => (
        <Link key={s.href} href={s.href} aria-current={menuOf(path) === s.href ? "page" : undefined} className="inline-flex min-h-11 items-center rounded-full px-4 transition-colors hover:bg-ice aria-[current=page]:bg-ice">
          {t(s.label)}
        </Link>
      ))}
    </nav>
  );
}

/** เมนูล่างของมือถือ อยู่ในระยะนิ้วโป้งทุกหน้า */
export function BottomNav({ signedIn }: { signedIn: boolean }) {
  const { t } = useL();
  const path = usePathname();
  const items = [
    { href: "/", label: t("หน้าแรก"), icon: "home" as const },
    ...SECTIONS.map((s) => ({ ...s, label: t(s.short) })),
    signedIn ? { href: "/me", label: t("โปรไฟล์"), icon: "user" as const } : { href: "/login", label: t("เข้าระบบ"), icon: "user" as const },
  ];
  return (
    <nav aria-label={t("เมนูหลัก")} className="fixed inset-x-0 bottom-0 z-20 rounded-t-3xl bg-white px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-4px_24px_rgb(14_40_135/0.14)] md:hidden">
      <ul className="mx-auto grid max-w-md grid-cols-4">
        {items.map((i) => (
          <li key={i.href}>
            <Link href={i.href} aria-current={menuOf(path) === i.href ? "page" : undefined} className="group flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-2xl text-[13px] leading-tight font-medium whitespace-nowrap text-soft aria-[current=page]:font-semibold aria-[current=page]:text-ink">
              <span className="grid h-8 w-14 place-items-center rounded-full transition-colors duration-200 group-aria-[current=page]:bg-mint">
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
