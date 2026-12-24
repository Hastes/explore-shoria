import { PHASE_DEVELOPMENT_SERVER } from "next/constants.js";

const basePath = process.env.BASE_PATH || "";

/** @returns {import('next').NextConfig} */
export default function nextConfig(phase) {
  return {
    output: phase === PHASE_DEVELOPMENT_SERVER ? undefined : "export",
    basePath,
    assetPrefix: basePath || undefined,
    trailingSlash: true,
    reactStrictMode: true,
    images: {
      unoptimized: true,
    },
    env: {
      NEXT_PUBLIC_BASE_PATH: basePath,
    },
  };
}
