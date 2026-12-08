import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/platform", destination: "/product", permanent: false },
      { source: "/tts", destination: "/data-ecosystem", permanent: false },
      { source: "/architecture", destination: "/modules", permanent: false },
      {
        source: "/architecture/:path*",
        destination: "/modules/:path*",
        permanent: false,
      },
    ];
  },
  cacheComponents: true,
  partialPrefetching: true,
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
