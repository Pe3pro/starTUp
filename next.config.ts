import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // หน้าสมัครเดิมถูกแทนด้วยการเข้าใช้ด้วยบัญชี มธ.
  redirects: async () => [{ source: "/signup/:path*", destination: "/login", permanent: false }],
  // รูปของที่ยืมจำกัดไฟล์ละ 5 MB (ปกติเบราว์เซอร์ย่อให้เล็กกว่านี้มากก่อนส่ง)
  experimental: { serverActions: { bodySizeLimit: "6mb" } },
};

export default nextConfig;
