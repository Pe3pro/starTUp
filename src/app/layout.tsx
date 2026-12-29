import type { Metadata } from "next";
import { Anuphan, Mitr } from "next/font/google";
import { LangProvider } from "@/components/Lang";
import { getL } from "@/lib/lang";
import "./globals.css";

const anuphan = Anuphan({ subsets: ["thai", "latin"], variable: "--font-anuphan" });
const heading = Mitr({ subsets: ["thai", "latin"], weight: ["500", "600"], variable: "--font-heading" });

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getL();
  return { title: "starTUp", description: t("หาทีม หาคนทำงาน และยืมของจากเพื่อนใน มธ. ได้ในที่เดียว") };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { lang } = await getL();
  return (
    <html lang={lang} className={`${anuphan.variable} ${heading.variable}`}>
      <body className="flex min-h-dvh flex-col overflow-x-clip text-lg leading-relaxed antialiased"><LangProvider lang={lang}>{children}</LangProvider></body>
    </html>
  );
}
