import type { NextConfig } from "next";

export default {
  output: "export",
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
  trailingSlash: true,
} satisfies NextConfig;
