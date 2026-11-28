// Server-only — Firebase Admin (Custom Token 발급)

import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getAuth, type Auth } from "firebase-admin/auth";
import { isValidUserKey } from "@/lib/auth-user-key";

let adminApp: App | null = null;
let adminAuth: Auth | null = null;

function ensureAdminApp(): App {
  if (getApps().length === 0) {
    const json = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
    if (!json) {
      throw new Error(
        "FIREBASE_SERVICE_ACCOUNT_JSON 환경 변수가 설정되지 않았습니다.",
      );
    }

    let serviceAccount: Record<string, string>;
    try {
      serviceAccount = JSON.parse(json) as Record<string, string>;
    } catch {
      throw new Error("FIREBASE_SERVICE_ACCOUNT_JSON JSON 파싱에 실패했습니다.");
    }

    adminApp = initializeApp({
      credential: cert(serviceAccount),
    });
  } else {
    adminApp = getApps()[0]!;
  }

  return adminApp;
}

function getAdminAuth(): Auth {
  if (adminAuth) return adminAuth;

  ensureAdminApp();
  adminAuth = getAuth(adminApp!);
  return adminAuth;
}

export function ensureFirebaseAdminApp(): App {
  return ensureAdminApp();
}

export function isFirebaseAdminConfigured(): boolean {
  return Boolean(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
}

export async function createFirebaseCustomToken(
  userKey: string,
  claims?: Record<string, unknown>,
): Promise<string> {
  if (!isValidUserKey(userKey)) {
    throw new Error("유효하지 않은 userKey입니다.");
  }
  return getAdminAuth().createCustomToken(userKey, claims);
}

export async function verifyGoogleIdToken(idToken: string) {
  return getAdminAuth().verifyIdToken(idToken);
}

export async function verifyFirebaseIdToken(
  idToken: string,
  checkRevoked = false,
) {
  return getAdminAuth().verifyIdToken(idToken, checkRevoked);
}

export async function createFirebaseSessionCookie(
  idToken: string,
  expiresInMs: number,
) {
  return getAdminAuth().createSessionCookie(idToken, {
    expiresIn: expiresInMs,
  });
}

export async function verifyFirebaseSessionCookie(sessionCookie: string) {
  return getAdminAuth().verifySessionCookie(sessionCookie, true);
}
