// Page: Layout-2 (Login) — OAuth 콜백 공통 처리

import type { AuthLoginResponse, AuthUser } from "@/types/auth";
import { completeAuthLogin } from "@/lib/auth-firebase-session";

export async function finalizeOAuthLogin(response: Response): Promise<AuthUser> {
  if (!response.ok) {
    throw new Error("OAuth login failed");
  }

  const login = (await response.json()) as AuthLoginResponse;
  return completeAuthLogin(login);
}
