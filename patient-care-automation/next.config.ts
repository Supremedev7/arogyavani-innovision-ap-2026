import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingIncludes: {
    "/api/**": ["./public/audio/**/*"],
  },
  async headers() {
    return [
      {
        source: "/audio/:path*.wav",
        headers: [
          {
            key: "Content-Type",
            value: "audio/wav",
          },
        ],
      },
    ];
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
