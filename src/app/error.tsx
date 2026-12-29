"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="grid flex-1 place-content-center justify-items-center bg-ice px-5 py-16 text-center">
      <h1 className="font-display text-3xl leading-snug md:text-4xl">โหลดหน้านี้ไม่สำเร็จ</h1>
      <p className="mt-3">ลองใหม่อีกครั้ง ถ้ายังไม่ได้ ให้รอสักครู่แล้วเปิดหน้านี้ใหม่</p>
      <button type="button" onClick={reset} className="btn mt-6 bg-navy text-white">ลองใหม่</button>
    </main>
  );
}
