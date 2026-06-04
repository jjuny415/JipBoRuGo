import type { NextConfig } from "next";
import { networkInterfaces } from "node:os";
import withPWAInit from "@ducanh2912/next-pwa";

const withPWA = withPWAInit({
  dest: "public",
  disable: process.env.NODE_ENV === "development",
  register: true,
  reloadOnOnline: true,
  cacheOnFrontEndNav: true,
  workboxOptions: {
    disableDevLogs: true,
  },
});

function getLocalLanOrigins(): string[] {
  const ips: string[] = [];
  for (const entries of Object.values(networkInterfaces())) {
    for (const net of entries ?? []) {
      if (net.family === "IPv4" && !net.internal) {
        ips.push(net.address);
      }
    }
  }
  return [...new Set(ips)];
}

const envDevOrigins = (process.env.ALLOWED_DEV_ORIGINS ?? "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const lanDevOrigins = [...new Set([...envDevOrigins, ...getLocalLanOrigins()])];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  turbopack: {},
  // 모바일(LAN IP)에서 dev 접속 시 /_next/* 리소스 허용 (hostname만 지원, CIDR 불가)
  allowedDevOrigins: lanDevOrigins,
};

export default withPWA(nextConfig);
