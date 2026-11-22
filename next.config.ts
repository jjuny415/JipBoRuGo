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

// dev 서버를 -H :: 로 띄우므로 localhost/127.0.0.1도 명시해야 HMR이 차단되지 않는다
const lanDevOrigins = [
  ...new Set([
    "localhost",
    "127.0.0.1",
    ...envDevOrigins,
    ...getLocalLanOrigins(),
  ]),
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  turbopack: {},
  // PC(localhost·127.0.0.1)·모바일(LAN IP) dev 접속 시 /_next/* 리소스 허용 (hostname만 지원, CIDR 불가)
  allowedDevOrigins: lanDevOrigins,
  // Layout-5·5.1 삭제 — 티켓 발급으로 직행
  async redirects() {
    return [
      {
        source: "/apply",
        destination: "/apply/payment",
        permanent: false,
      },
      {
        source: "/apply/terms",
        destination: "/apply/payment",
        permanent: false,
      },
    ];
  },
};

export default withPWA(nextConfig);
