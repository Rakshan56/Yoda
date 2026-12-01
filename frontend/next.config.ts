import type { NextConfig } from "next";

const backendApiUrl = process.env.BACKEND_API_URL?.replace(/\/+$/, "");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: process.env.VERCEL ? undefined : "standalone",
  outputFileTracingRoot: process.cwd(),
  async rewrites() {
    if (process.env.VERCEL) return [];

    return [
      {
        source: "/api/v1/:path*",
        destination: `${backendApiUrl ?? "http://localhost:8000/api/v1"}/:path*`
      }
    ];
  }
};

export default nextConfig;
