import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  cacheComponents: true,
  // Documented way to fully disable streaming metadata:
  // https://nextjs.org/docs/app/api-reference/config/next-config-js/htmlLimitedBots#disabling
  htmlLimitedBots: /.*/,
};

export default nextConfig;
