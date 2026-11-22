// Page: Layout-2 (Login) — 구글 간편 로그인 (Firebase Auth)

import { signInWithPopup, signOut as firebaseSignOut } from "firebase/auth";
import { auth, googleProvider } from "@/lib/firebase";
import type { AuthLoginResponse, AuthUser } from "@/types/auth";
import { completeAuthLogin } from "@/lib/auth-firebase-session";

function authUserFromGooglePopup(user: {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
}): AuthUser {
  return {
    uid: user.uid,
    provider: "google",
    name: user.displayName ?? "",
    email: user.email ?? "",
    photoURL: user.photoURL ?? "",
  };
}

export async function signInWithGoogle(): Promise<AuthUser> {
  const result = await signInWithPopup(auth, googleProvider);

  try {
    const idToken = await result.user.getIdToken();
    const res = await fetch("/api/auth/firebase-token", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken }),
    });

    if (res.ok) {
      const login = (await res.json()) as AuthLoginResponse;
      return completeAuthLogin(login);
    }
  } catch (error) {
    console.warn("Custom Token 교환 실패 — 개발 모드 fallback:", error);
  }

  return authUserFromGooglePopup(result.user);
}

export async function signOutFirebase(): Promise<void> {
  try {
    await firebaseSignOut(auth);
  } catch {
    // 이미 로그아웃 상태 등은 무시
  }
}
