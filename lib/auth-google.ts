// Page: Layout-2 (Login) — 구글 간편 로그인 (Firebase Auth)

import { signInWithPopup, signOut as firebaseSignOut } from "firebase/auth";
import { auth, googleProvider } from "@/lib/firebase";
import type { AuthUser } from "@/types/auth";

export async function signInWithGoogle(): Promise<AuthUser> {
  const result = await signInWithPopup(auth, googleProvider);
  const u = result.user;
  return {
    uid: u.uid,
    provider: "google",
    name: u.displayName ?? "",
    email: u.email ?? "",
    photoURL: u.photoURL ?? "",
  };
}

export async function signOutFirebase(): Promise<void> {
  try {
    await firebaseSignOut(auth);
  } catch {
    // 이미 로그아웃 상태 등은 무시
  }
}
