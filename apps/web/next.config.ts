import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@nutrition/db", "@nutrition/shared"],
  experimental: {
    serverComponentsExternalPackages: ["postgres"],
  },
};

export default nextConfig;
