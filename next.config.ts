import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.resolve(process.cwd()),
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "ubtxtsyqexklbknebqow.supabase.co",
      },
      {
        protocol: "https",
        hostname: "akmweb.youngjoygame.com",
      },
    ],
  },
};

export default nextConfig;
