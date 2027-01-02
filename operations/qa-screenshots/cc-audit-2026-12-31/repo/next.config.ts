import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  serverExternalPackages: ["@electric-sql/pglite", "pg"],
  outputFileTracingIncludes: {
    "/*": ["./data/**/*", "./public/brand-kits/**/*", "./public/brand/**/*", "./migrations/**/*"],
  },
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/brand/lockup-dark.svg", destination: "/lockups/lockup-dark.svg" },
        { source: "/brand/lockup-light.svg", destination: "/lockups/lockup-light.svg" },
      ],
    };
  },
};

export default nextConfig;
