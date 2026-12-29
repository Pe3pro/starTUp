"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto w-full max-w-xl flex-1 px-5 py-20">
      <h1 className="font-display text-4xl leading-snug">โหลดหน้านี้ไม่สำเร็จ</h1>
      <p className="mt-3">ลองใหม่อีกครั้ง ถ้ายังไม่ได้ ให้รอสักครู่แล้วเปิดหน้านี้ใหม่</p>
      <button type="button" onClick={reset} className="mt-6 min-h-12 cursor-pointer bg-forest px-6 font-semibold text-white">ลองใหม่</button>
    </main>
  );
}
