import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

export function Page({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-xl flex-1 px-5 py-10">
        <h1 className="mb-6 font-display text-[clamp(1.6rem,8.6vw,2.25rem)] leading-snug [overflow-wrap:anywhere]">{title}</h1>
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
