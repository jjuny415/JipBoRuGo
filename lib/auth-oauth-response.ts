// OAuth 검증 후 Custom Token 포함 응답 — lib/auth-oauth-response.ts (server)

import type { AuthUser, AuthLoginResponse } from "@/types/auth";
import { getAuthUserKey } from "@/lib/auth-user-key";
import {
  createFirebaseCustomToken,
  isFirebaseAdminConfigured,
} from "@/lib/firebase-admin";

export async function buildAuthLoginResponse(
  authUser: AuthUser,
): Promise<AuthLoginResponse> {
  const userKey = getAuthUserKey(authUser);
  if (!userKey) {
    throw new Error("userKey를 생성할 수 없습니다.");
  }

  if (!isFirebaseAdminConfigured()) {
    console.warn(
      "FIREBASE_SERVICE_ACCOUNT_JSON 미설정 — Firestore Rules(인증 필수) 동작 시 클라우드 동기화 불가",
    );
    return { authUser, customToken: null };
  }

  const claims: Record<string, string> = {
    provider: authUser.provider,
  };
  if (authUser.email.trim()) {
    claims.email = authUser.email.trim();
  }
  if (authUser.name.trim()) {
    claims.name = authUser.name.trim();
  }
  if (authUser.photoURL.trim()) {
    claims.picture = authUser.photoURL.trim();
  }

  const customToken = await createFirebaseCustomToken(userKey, claims);
  return { authUser, customToken };
}
