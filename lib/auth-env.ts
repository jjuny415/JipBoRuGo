// Page: Layout-2 — 인증 환경 판별 (클라이언트·서버 공통 가능)

export function isLocalDevHost(hostname?: string) {
  if (typeof window !== "undefined") {
    const host = window.location.hostname;
    return host === "localhost" || host === "127.0.0.1";
  }
  if (!hostname) return process.env.NODE_ENV !== "production";
  return hostname === "localhost" || hostname === "127.0.0.1";
}
