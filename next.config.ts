import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // หน้าสมัครเดิมถูกแทนด้วยการเข้าใช้ด้วยบัญชี มธ.
  redirects: async () => [{ source: "/signup/:path*", destination: "/login", permanent: false }],
};

export default nextConfig;
