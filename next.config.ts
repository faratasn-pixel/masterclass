import type { NextConfig } from "next";

const config: NextConfig = {
  devIndicators: false,
  async redirects() {
    return ["/pdv_masterclass", "/pvd_masterclass"].map(source => ({
      source,
      destination: "/",
      permanent: true,
    }));
  },
  async headers() {
    return ["/media/:path*", "/fonts/:path*", "/videos/:path*"].map(source => ({
      source,
      headers: [{ key: "Cache-Control", value: "public, max-age=86400" }],
    }));
  },
};

export default config;
