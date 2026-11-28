// Server-only — 로그인 세션 쿠키 (Firebase Session Cookie) + CSRF

import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import type { DecodedIdToken } from "firebase-admin/auth";
import type { AuthProviderId, AuthUser } from "@/types/auth";
import {
  createFirebaseCustomToken,
  createFirebaseSessionCookie,
  isFirebaseAdminConfigured,
  verifyFirebaseIdToken,
  verifyFirebaseSessionCookie,
} from "@/lib/firebase-admin";
import { isValidUserKey } from "@/lib/auth-user-key";

export const SESSION_COOKIE_NAME = "zipborugo_session";
export const CSRF_COOKIE_NAME = "zipborugo_csrf";

/** Firebase Session Cookie 최대 14일 */
export const SESSION_EXPIRES_MS = 60 * 60 * 24 * 14 * 1000;
const CSRF_MAX_AGE_SEC = 60 * 60; // 1시간

export function isSessionCookieSecure() {
  return process.env.NODE_ENV === "production";
}

export function applySessionCookie(response: NextResponse, sessionCookie: string) {
  response.cookies.set(SESSION_COOKIE_NAME, sessionCookie, {
    httpOnly: true,
    secure: isSessionCookieSecure(),
    sameSite: "lax",
    path: "/",
    maxAge: Math.floor(SESSION_EXPIRES_MS / 1000),
  });
}

export function clearSessionCookie(response: NextResponse) {
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: isSessionCookieSecure(),
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export function createCsrfToken() {
  return randomBytes(32).toString("hex");
}

export function applyCsrfCookie(response: NextResponse, csrfToken: string) {
  response.cookies.set(CSRF_COOKIE_NAME, csrfToken, {
    httpOnly: true,
    secure: isSessionCookieSecure(),
    sameSite: "lax",
    path: "/",
    maxAge: CSRF_MAX_AGE_SEC,
  });
}

export function clearCsrfCookie(response: NextResponse) {
  response.cookies.set(CSRF_COOKIE_NAME, "", {
    httpOnly: true,
    secure: isSessionCookieSecure(),
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export function readCookieValue(
  cookieHeader: string | null,
  name: string,
): string {
  if (!cookieHeader) return "";
  const match = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`));
  if (!match) return "";
  return decodeURIComponent(match.slice(name.length + 1));
}

export function assertValidCsrf(
  cookieHeader: string | null,
  bodyToken: string | undefined,
) {
  const cookieToken = readCookieValue(cookieHeader, CSRF_COOKIE_NAME);
  const provided = bodyToken?.trim() ?? "";
  if (!cookieToken || !provided || cookieToken !== provided) {
    throw new Error("CSRF_INVALID");
  }
}

export function authUserFromDecodedToken(decoded: DecodedIdToken): AuthUser | null {
  const userKey = decoded.uid;
  if (!isValidUserKey(userKey)) return null;

  const colon = userKey.indexOf(":");
  const provider = userKey.slice(0, colon) as AuthProviderId;
  const uid = userKey.slice(colon + 1);
  if (!uid || (provider !== "google" && provider !== "kakao" && provider !== "naver")) {
    return null;
  }

  const claims = decoded as DecodedIdToken & {
    name?: string;
    picture?: string;
    provider?: string;
  };

  return {
    uid,
    provider,
    name: typeof claims.name === "string" ? claims.name : "",
    email: decoded.email ?? "",
    photoURL: typeof claims.picture === "string" ? claims.picture : "",
  };
}

/** 최근 로그인(5분 이내) ID 토큰만 세션 쿠키로 교환 — 탈취 토큰 창 축소 */
const MAX_AUTH_AGE_SEC = 5 * 60;

export async function mintSessionCookieFromIdToken(idToken: string) {
  if (!isFirebaseAdminConfigured()) {
    throw new Error("Firebase Admin 미설정");
  }

  const decoded = await verifyFirebaseIdToken(idToken);
  const authTime =
    typeof decoded.auth_time === "number" ? decoded.auth_time : 0;
  const nowSec = Math.floor(Date.now() / 1000);
  if (!authTime || nowSec - authTime > MAX_AUTH_AGE_SEC) {
    throw new Error("STALE_ID_TOKEN");
  }

  return createFirebaseSessionCookie(idToken, SESSION_EXPIRES_MS);
}

/**
 * 자동 로그인 유지 — 기기에 남은 Firebase 로그인(폐기 여부 확인)으로 세션 쿠키를 연장·재발급.
 * 방금 로그인한 경우가 아니므로 auth_time 제한을 두지 않는다.
 */
export async function renewSessionCookieFromIdToken(idToken: string) {
  if (!isFirebaseAdminConfigured()) {
    throw new Error("Firebase Admin 미설정");
  }

  const decoded = await verifyFirebaseIdToken(idToken, true);
  if (!authUserFromDecodedToken(decoded)) {
    throw new Error("INVALID_USER_KEY");
  }

  return createFirebaseSessionCookie(idToken, SESSION_EXPIRES_MS);
}

export async function restoreLoginFromSessionCookie(sessionCookie: string) {
  if (!isFirebaseAdminConfigured()) {
    return null;
  }

  const decoded = await verifyFirebaseSessionCookie(sessionCookie);
  const authUser = authUserFromDecodedToken(decoded);
  if (!authUser) return null;

  const claims: Record<string, string> = {};
  if (authUser.email.trim()) claims.email = authUser.email.trim();
  if (authUser.name.trim()) claims.name = authUser.name.trim();
  if (authUser.photoURL.trim()) claims.picture = authUser.photoURL.trim();
  claims.provider = authUser.provider;

  const customToken = await createFirebaseCustomToken(decoded.uid, claims);
  return { authUser, customToken };
}
