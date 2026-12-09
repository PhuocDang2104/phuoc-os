import type { NextConfig } from "next";
import { profile } from "./lib/portfolio";

const nextConfig: NextConfig = {
  ...(process.env.PORTFOLIO_STANDALONE === "1" ? { output: "standalone" as const } : {}),
  devIndicators: false,
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
      {
        source: "/resume.pdf",
        headers: [
          {
            key: "Content-Disposition",
            value: `inline; filename="${profile.resumeFilename}"`,
          },
        ],
      },
    ];
  },
};

export default nextConfig;
