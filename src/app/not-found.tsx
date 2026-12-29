import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto w-full max-w-xl flex-1 px-5 py-20">
      <h1 className="font-display text-4xl leading-snug">ไม่พบหน้านี้</h1>
      <p className="mt-3">ลิงก์อาจพิมพ์ผิด หรือหน้าถูกลบแล้ว</p>
      <Link href="/" className="mt-6 inline-flex min-h-12 items-center bg-forest px-6 font-semibold text-white">กลับหน้าแรก</Link>
    </main>
  );
}
