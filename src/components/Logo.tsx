import Image from "next/image";
import Link from "next/link";

export function Logo() {
  return (
    <Link href="/" aria-label="starTUp หน้าแรก" className="inline-flex min-h-11 items-center">
      <Image src="/logo.png" width={904} height={633} alt="starTUp" priority className="h-14 w-auto md:h-16" />
    </Link>
  );
}
