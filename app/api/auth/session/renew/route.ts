// Page: Layout-2 — 자동 로그인 유지 (세션 쿠키 연장·재발급)

import { NextResponse } from "next/server";
import {
  applySessionCookie,
  assertValidCsrf,
  clearCsrfCookie,
  renewSessionCookieFromIdToken,
} from "@/lib/auth-session-server";
import { isFirebaseAdminConfigured } from "@/lib/firebase-admin";

export const runtime = "nodejs";

const INVALID_TOKEN_CODES = new Set([
  "auth/id-token-expired",
  "auth/id-token-revoked",
  "auth/argument-error",
  "auth/user-disabled",
  "auth/user-not-found",
]);

/** POST — 기기의 Firebase ID 토큰 → 새 14일 세션 쿠키 (CSRF 필수) */
export async function POST(request: Request) {
  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json(
      { error: "Firebase Admin 미설정" },
      { status: 503 },
    );
  }

  let idToken = "";
  let csrfToken = "";
  try {
    const body = (await request.json()) as {
      idToken?: string;
      csrfToken?: string;
    };
    idToken = body.idToken?.trim() ?? "";
    csrfToken = body.csrfToken?.trim() ?? "";
  } catch {
    return NextResponse.json({ error: "잘못된 요청입니다." }, { status: 400 });
  }

  try {
    assertValidCsrf(request.headers.get("cookie"), csrfToken);
  } catch {
    return NextResponse.json({ error: "잘못된 요청입니다." }, { status: 403 });
  }

  if (!idToken) {
    return NextResponse.json(
      { error: "idToken이 필요합니다." },
      { status: 400 },
    );
  }

  try {
    const sessionCookie = await renewSessionCookieFromIdToken(idToken);
    const response = NextResponse.json({ ok: true });
    applySessionCookie(response, sessionCookie);
    clearCsrfCookie(response);
    return response;
  } catch (error) {
    console.error("세션 연장 실패:", error);
    const code = (error as { code?: unknown } | null)?.code;
    const invalid =
      (typeof code === "string" && INVALID_TOKEN_CODES.has(code)) ||
      (error instanceof Error && error.message === "INVALID_USER_KEY");
    return NextResponse.json(
      { error: invalid ? "다시 로그인해 주세요." : "잠시 연결이 불안정해요." },
      { status: invalid ? 401 : 503 },
    );
  }
}
