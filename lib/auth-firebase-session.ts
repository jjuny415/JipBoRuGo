// Page: Layout-2 (Login) — 클라이언트 Firebase Auth 세션 + 서버 세션 쿠키

import { signInWithCustomToken, signOut as firebaseSignOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { isLocalDevHost } from "@/lib/auth-env";
import type { AuthLoginResponse } from "@/types/auth";
import type { AuthUser } from "@/types/auth";
import { getAuthUserKey } from "@/lib/auth-user-key";

export async function establishFirebaseSession(
  customToken: string | null | undefined,
): Promise<void> {
  if (!customToken) return;
  await signInWithCustomToken(auth, customToken);
}

async function fetchCsrfToken(): Promise<string> {
  const res = await fetch("/api/auth/csrf", {
    method: "GET",
    credentials: "include",
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error("CSRF 토큰을 받지 못했습니다.");
  }
  const data = (await res.json()) as { csrfToken?: string };
  if (!data.csrfToken) {
    throw new Error("CSRF 토큰이 비어 있습니다.");
  }
  return data.csrfToken;
}

/** Firebase ID 토큰 → httpOnly 세션 쿠키 (재접속 복구용, CSRF 포함) */
async function persistServerSessionCookie(): Promise<void> {
  const current = auth.currentUser;
  if (!current) {
    throw new Error("Firebase 사용자가 없습니다.");
  }

  const csrfToken = await fetchCsrfToken();
  const idToken = await current.getIdToken(/* forceRefresh */ true);
  const res = await fetch("/api/auth/session", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ idToken, csrfToken }),
  });
  if (!res.ok) {
    throw new Error("세션 쿠키 저장에 실패했습니다.");
  }
}

export type SessionRenewResult = "renewed" | "rejected" | "unreachable";

const SESSION_RENEWED_AT_KEY = "zipborugo:session-renewed-at";
const SESSION_RENEW_INTERVAL_MS = 24 * 60 * 60 * 1000;

/**
 * 자동 로그인 유지 — 기기의 Firebase 로그인으로 세션 쿠키(14일)를 새로 받는다.
 * rejected: 계정 폐기·삭제 등으로 서버가 거절 (로그아웃 근거)
 */
export async function renewServerSessionCookie(): Promise<SessionRenewResult> {
  const current = auth.currentUser;
  if (!current) return "rejected";
  try {
    const csrfToken = await fetchCsrfToken();
    const idToken = await current.getIdToken();
    const res = await fetch("/api/auth/session/renew", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ idToken, csrfToken }),
    });
    if (res.ok) {
      try {
        localStorage.setItem(SESSION_RENEWED_AT_KEY, String(Date.now()));
      } catch {
        // ignore
      }
      return "renewed";
    }
    return res.status === 401 ? "rejected" : "unreachable";
  } catch (error) {
    console.warn("세션 연장 실패:", error);
    return "unreachable";
  }
}

/** 접속할 때마다 하루 한 번씩 쿠키를 연장 — 자주 오는 사용자는 로그아웃되지 않는다 */
export function renewServerSessionCookieIfDue(): void {
  let last = 0;
  try {
    last = Number(localStorage.getItem(SESSION_RENEWED_AT_KEY) ?? 0);
  } catch {
    // ignore
  }
  if (Date.now() - last < SESSION_RENEW_INTERVAL_MS) return;
  void renewServerSessionCookie();
}

export async function clearServerSessionCookie(): Promise<void> {
  try {
    await fetch("/api/auth/session", {
      method: "DELETE",
      credentials: "include",
    });
  } catch {
    // 네트워크 실패해도 로컬 로그아웃은 진행
  }
}

/**
 * 재접속: httpOnly 세션 쿠키 → Custom Token → Firebase + authUser
 * - restored: 복구 성공
 * - signed_out: 쿠키 없음·만료·폐기 (서버가 401로 확답)
 * - unreachable: 네트워크·서버 오류 — 로그아웃 근거가 아님
 */
export type SessionRestoreResult =
  | { status: "restored"; authUser: AuthUser }
  | { status: "signed_out" }
  | { status: "unreachable" };

const SESSION_RESTORE_TIMEOUT_MS = 8000;

export async function restoreAuthSessionFromCookie(): Promise<SessionRestoreResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), SESSION_RESTORE_TIMEOUT_MS);
  try {
    const res = await fetch("/api/auth/session", {
      method: "GET",
      credentials: "include",
      cache: "no-store",
      signal: controller.signal,
    });
    if (res.status === 401) return { status: "signed_out" };
    if (!res.ok) return { status: "unreachable" };

    const login = (await res.json()) as AuthLoginResponse;
    if (!login.authUser || !login.customToken) return { status: "signed_out" };

    // 세션 쿠키(최대 14일)는 이미 유효 — 여기서 재발급하지 않음
    // (재발급 시 auth_time 5분 제한에 걸려 장기 재접속이 실패함)
    await establishFirebaseSession(login.customToken);
    return { status: "restored", authUser: login.authUser };
  } catch (error) {
    console.warn("세션 쿠키 복구 실패:", error);
    return { status: "unreachable" };
  } finally {
    clearTimeout(timer);
  }
}

export async function completeAuthLogin(
  response: AuthLoginResponse,
): Promise<AuthUser> {
  if (!response.customToken) {
    if (!isLocalDevHost()) {
      throw new Error(
        "로그인 서버 설정이 아직 완전하지 않아요. 잠시 후 다시 시도해 주세요.",
      );
    }
    console.warn(
      "FIREBASE_SERVICE_ACCOUNT_JSON 미설정 — 로컬 전용 로그인 (클라우드 동기화 없음)",
    );
    return response.authUser;
  }

  try {
    await establishFirebaseSession(response.customToken);
    await persistServerSessionCookie();
    try {
      localStorage.setItem(SESSION_RENEWED_AT_KEY, String(Date.now()));
    } catch {
      // ignore
    }
  } catch (error) {
    console.warn("Firebase 세션 확립 실패:", error);
    try {
      await firebaseSignOut(auth);
    } catch {
      // ignore
    }
    if (!isLocalDevHost()) {
      throw new Error(
        "로그인 연결에 실패했어요. 네트워크 상태를 확인한 뒤 다시 시도해 주세요.",
      );
    }
  }
  return response.authUser;
}

export function isFirebaseSessionMatching(authUser: AuthUser | null): boolean {
  if (!authUser) return auth.currentUser == null;
  const userKey = getAuthUserKey(authUser);
  if (!userKey) return false;
  return auth.currentUser?.uid === userKey;
}
