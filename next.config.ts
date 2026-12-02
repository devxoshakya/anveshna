import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**"

      }
    ]
  },
  compiler: {
    styledComponents: true,
  },
  async headers() {
    return [
      {
        // Landing films and their posters never change under the same path:
        // cache them for a year so repeat visits play instead of re-posting.
        source: "/videos/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
