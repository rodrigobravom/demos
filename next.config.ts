import type { NextConfig } from "next";

// O binário do ffmpeg precisa ir junto das funções que convertem áudio.
const ffmpegBinary = ["./node_modules/ffmpeg-static/ffmpeg"];

const nextConfig: NextConfig = {
  serverExternalPackages: ["ffmpeg-static"],
  // Demos compartilhadas não aparecem em buscadores.
  async headers() {
    return [{ source: "/s/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex" }] }];
  },
  outputFileTracingIncludes: {
    "/api/tracks/*/complete": ffmpegBinary,
    "/api/tracks/*/retry": ffmpegBinary,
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
