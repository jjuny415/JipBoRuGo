// Page: Layout-2 (Login) — 클라이언트 Firebase Auth 세션

import { signInWithCustomToken } from "firebase/auth";
import { auth } from "@/lib/firebase";
import type { AuthLoginResponse } from "@/types/auth";
import type { AuthUser } from "@/types/auth";
import { getAuthUserKey } from "@/lib/auth-user-key";

export async function establishFirebaseSession(
  customToken: string | null | undefined,
): Promise<void> {
  if (!customToken) return;
  await signInWithCustomToken(auth, customToken);
}

export async function completeAuthLogin(
  response: AuthLoginResponse,
): Promise<AuthUser> {
  try {
    await establishFirebaseSession(response.customToken);
  } catch (error) {
    console.warn(
      "Firebase Custom Token 로그인 실패 (로컬 로그인은 계속됩니다):",
      error,
    );
  }
  return response.authUser;
}

export function isFirebaseSessionMatching(authUser: AuthUser | null): boolean {
  if (!authUser) return auth.currentUser == null;
  const userKey = getAuthUserKey(authUser);
  if (!userKey) return false;
  return auth.currentUser?.uid === userKey;
}
