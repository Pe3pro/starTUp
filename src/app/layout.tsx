import type { Metadata } from "next";
import { Anuphan, Bai_Jamjuree } from "next/font/google";
import "./globals.css";

const anuphan = Anuphan({ subsets: ["thai", "latin"], variable: "--font-anuphan" });
const jamjuree = Bai_Jamjuree({ subsets: ["thai", "latin"], weight: "700", variable: "--font-jamjuree" });

export const metadata: Metadata = {
  title: "starTUp",
  description: "หาทีม หาคนทำงาน และยืมของจากเพื่อนใน มธ. ได้ในที่เดียว",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th" className={`${anuphan.variable} ${jamjuree.variable}`}>
      <body className="flex min-h-dvh flex-col overflow-x-clip text-lg leading-relaxed antialiased">{children}</body>
    </html>
  );
}
