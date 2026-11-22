// 배포 전 로그인/OAuth 설정 점검 — GET /api/health/auth

import { NextResponse } from "next/server";
import {
  getAuthHealthCheck,
  getProductionOAuthRedirects,
} from "@/lib/auth-health";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const health = getAuthHealthCheck();

  const forwardedHost = request.headers.get("x-forwarded-host");
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.trim()
    || (forwardedHost
      ? `${request.headers.get("x-forwarded-proto") ?? "https"}://${forwardedHost}`
      : new URL(request.url).origin);

  const redirects = getProductionOAuthRedirects(siteUrl);

  return NextResponse.json({
    ...health,
    siteUrl,
    oauthRedirectUris: redirects,
    userAccessNote:
      "실 사용자는 localhost가 아닌 배포 URL(예: https://your-domain.com)로만 접속합니다. OAuth Redirect URI도 그 URL 기준으로 등록해야 합니다.",
  });
}
