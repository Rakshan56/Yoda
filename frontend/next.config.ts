import type { NextConfig } from "next";

const backendApiUrl = process.env.BACKEND_API_URL?.replace(/\/+$/, "");

if (process.env.VERCEL && !backendApiUrl) {
  throw new Error("BACKEND_API_URL must be set for Vercel deployments.");
}

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: process.env.VERCEL ? undefined : "standalone",
  outputFileTracingRoot: process.cwd(),
  async rewrites() {
    return [
      {
        source: "/api/v1/:path*",
        destination: `${backendApiUrl ?? "http://localhost:8000/api/v1"}/:path*`
      }
    ];
  }
};

export default nextConfig;
