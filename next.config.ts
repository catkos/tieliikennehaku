import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    remotePatterns: [new URL("https://weathercam.digitraffic.fi/**")],
  },
};

export default nextConfig;
