import type { NextConfig } from "next";

// Endereço do backend visto pelo servidor do Next.
// Atenção: em `next build` este valor fica gravado nos rewrites.
const apiUrl = process.env.API_INTERNAL_URL || "http://127.0.0.1:3333";

const nextConfig: NextConfig = {
  output: "standalone",
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${apiUrl}/api/:path*` }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
