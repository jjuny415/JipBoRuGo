// Page: Layout-2 — 로그인 세션 쿠키 발급·복구·삭제

import { NextResponse } from "next/server";
import {
  applySessionCookie,
  assertValidCsrf,
  clearCsrfCookie,
  clearSessionCookie,
  mintSessionCookieFromIdToken,
  readCookieValue,
  restoreLoginFromSessionCookie,
  SESSION_COOKIE_NAME,
} from "@/lib/auth-session-server";
import { isFirebaseAdminConfigured } from "@/lib/firebase-admin";

export const runtime = "nodejs";

/** POST — Firebase ID 토큰 → httpOnly 세션 쿠키 (CSRF 필수) */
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
    return NextResponse.json(
      { error: "잘못된 요청입니다. 새로고침 후 다시 시도해 주세요." },
      { status: 403 },
    );
  }

  if (!idToken) {
    return NextResponse.json(
      { error: "idToken이 필요합니다." },
      { status: 400 },
    );
  }

  try {
    const sessionCookie = await mintSessionCookieFromIdToken(idToken);
    const response = NextResponse.json({ ok: true });
    applySessionCookie(response, sessionCookie);
    clearCsrfCookie(response);
    return response;
  } catch (error) {
    console.error("세션 쿠키 발급 실패:", error);
    const stale =
      error instanceof Error && error.message === "STALE_ID_TOKEN";
    return NextResponse.json(
      {
        error: stale
          ? "로그인이 만료됐어요. 다시 로그인해 주세요."
          : "세션을 만들지 못했습니다.",
      },
      { status: 401 },
    );
  }
}

/** GET — 세션 쿠키 → Custom Token + authUser (재접속 복구) */
export async function GET(request: Request) {
  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json(
      { error: "Firebase Admin 미설정" },
      { status: 503 },
    );
  }

  const sessionCookie = readCookieValue(
    request.headers.get("cookie"),
    SESSION_COOKIE_NAME,
  );

  if (!sessionCookie) {
    return NextResponse.json({ error: "세션 없음" }, { status: 401 });
  }

  try {
    const restored = await restoreLoginFromSessionCookie(sessionCookie);
    if (!restored) {
      const response = NextResponse.json(
        { error: "세션이 유효하지 않습니다." },
        { status: 401 },
      );
      clearSessionCookie(response);
      return response;
    }
    return NextResponse.json(restored);
  } catch (error) {
    console.error("세션 복구 실패:", error);
    if (!isInvalidSessionError(error)) {
      return NextResponse.json(
        { error: "잠시 연결이 불안정해요." },
        { status: 503 },
      );
    }
    const response = NextResponse.json(
      { error: "세션이 만료되었습니다." },
      { status: 401 },
    );
    clearSessionCookie(response);
    return response;
  }
}

const INVALID_SESSION_CODES = new Set([
  "auth/session-cookie-expired",
  "auth/session-cookie-revoked",
  "auth/argument-error",
  "auth/invalid-session-cookie-duration",
  "auth/user-disabled",
  "auth/user-not-found",
]);

/** 쿠키 자체가 무효인 경우만 로그아웃 — 일시 장애로 세션을 지우지 않는다 */
function isInvalidSessionError(error: unknown): boolean {
  const code = (error as { code?: unknown } | null)?.code;
  return typeof code === "string" && INVALID_SESSION_CODES.has(code);
}

/** DELETE — 로그아웃 시 세션 쿠키 삭제 */
export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  clearSessionCookie(response);
  clearCsrfCookie(response);
  return response;
}
