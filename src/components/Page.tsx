import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

/** หน้าเนื้อหาและฟอร์ม: ชื่อหน้าบนพื้นฟ้า เนื้อหาอยู่บนแผ่นขาว มือถือแผ่นเต็มความกว้างจอ */
export function Page({ title, wide, children }: { title: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main className="flex flex-1 flex-col bg-ice md:pb-14">
        <h1 className={`mx-auto w-full px-5 pt-4 pb-5 font-display text-[clamp(1.75rem,8.6vw,2.5rem)] leading-snug [overflow-wrap:anywhere] md:px-10 md:pt-8 ${wide ? "max-w-6xl" : "max-w-2xl"}`}>{title}</h1>
        <div className={`mx-auto w-full flex-1 rounded-t-[2rem] bg-white px-5 pt-7 pb-6 md:flex-none md:rounded-[2rem] md:p-10 ${wide ? "max-w-6xl" : "max-w-2xl"}`}>{children}</div>
      </main>
      <SiteFooter />
    </>
  );
}
