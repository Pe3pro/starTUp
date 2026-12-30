import Image from "next/image";
import Link from "next/link";
import { getL } from "@/lib/lang";

export async function Logo() {
  const { t } = await getL();
  return (
    <Link href="/" aria-label={t("starTUp หน้าแรก")} className="inline-flex min-h-11 items-center">
      <Image src="/logo.png" width={904} height={633} alt="starTUp" priority className="h-14 w-auto md:h-16" />
    </Link>
  );
}
