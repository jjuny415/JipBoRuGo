// Page: Layout-1·2 — 기기에 남기는 로그인 상태 (다음 접속 때 자동 재접속 판단용)

import type { AuthUser } from "@/types/auth";
import { STORAGE_KEYS } from "@/lib/constants";

function isBrowser() {
  return typeof window !== "undefined";
}

export function loadAuthUser(): AuthUser | null {
  if (!isBrowser()) return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.authUser);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AuthUser>;
    if (!parsed.uid || !parsed.provider) return null;
    return {
      uid: parsed.uid,
      provider: parsed.provider,
      name: parsed.name ?? "",
      email: parsed.email ?? "",
      photoURL: parsed.photoURL ?? "",
    };
  } catch {
    return null;
  }
}

export function saveAuthUser(user: AuthUser) {
  if (!isBrowser()) return;
  localStorage.setItem(STORAGE_KEYS.authUser, JSON.stringify(user));
}

export function clearAuthUser() {
  if (!isBrowser()) return;
  localStorage.removeItem(STORAGE_KEYS.authUser);
}
