// 배포 전 로그인/OAuth 설정 점검 — GET /api/health/auth

import { NextResponse } from "next/server";
import {
  getAuthHealthCheck,
  getProductionOAuthRedirects,
} from "@/lib/auth-health";

export const runtime = "nodejs";

/** Admin SDK가 실제 서버에서 로드·초기화되는지 (서비스 계정 JSON 형식 포함) */
async function checkFirebaseAdminRuntime() {
  try {
    const admin = await import("@/lib/firebase-admin");
    if (!admin.isFirebaseAdminConfigured()) {
      return { id: "firebase_admin_runtime", ok: false, detail: "JSON 미설정" };
    }
    admin.ensureFirebaseAdminApp();
    return {
      id: "firebase_admin_runtime",
      ok: true,
      detail: "Firebase Admin 초기화 성공",
    };
  } catch (error) {
    return {
      id: "firebase_admin_runtime",
      ok: false,
      detail: `Firebase Admin 로드 실패: ${
        error instanceof Error ? error.message : String(error)
      }`,
    };
  }
}

export async function GET(request: Request) {
  const health = getAuthHealthCheck();
  const adminRuntime = await checkFirebaseAdminRuntime();

  const forwardedHost = request.headers.get("x-forwarded-host");
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.trim()
    || (forwardedHost
      ? `${request.headers.get("x-forwarded-proto") ?? "https"}://${forwardedHost}`
      : new URL(request.url).origin);

  const redirects = getProductionOAuthRedirects(siteUrl);

  return NextResponse.json({
    ...health,
    ok: health.ok && adminRuntime.ok,
    checks: [...health.checks, adminRuntime],
    runtime: { node: process.version },
    siteUrl,
    oauthRedirectUris: redirects,
    userAccessNote:
      "실 사용자는 localhost가 아닌 배포 URL(예: https://your-domain.com)로만 접속합니다. OAuth Redirect URI도 그 URL 기준으로 등록해야 합니다.",
  });
}
