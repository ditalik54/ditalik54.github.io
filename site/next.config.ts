import type { NextConfig } from "next";

// The site is served from https://ditalik54.github.io/ (a user site), so no basePath is needed.
// For a project site such as /portfolio, build with NEXT_PUBLIC_BASE_PATH=/portfolio.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  basePath: basePath || undefined,
  assetPrefix: basePath || undefined,
};

export default nextConfig;
