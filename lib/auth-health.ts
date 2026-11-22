// Server-only — 배포 환경 로그인/OAuth 설정 점검 (비밀값 노출 없음)

import { isFirebaseAdminConfigured } from "@/lib/firebase-admin";

export type AuthHealthCheck = {
  ok: boolean;
  checks: {
    id: string;
    ok: boolean;
    detail: string;
  }[];
};

export function getAuthHealthCheck(): AuthHealthCheck {
  const checks: AuthHealthCheck["checks"] = [];

  const kakaoRestKey = Boolean(process.env.NEXT_PUBLIC_KAKAO_REST_KEY?.trim());
  checks.push({
    id: "kakao_rest_key",
    ok: kakaoRestKey,
    detail: kakaoRestKey
      ? "카카오 REST API 키 설정됨"
      : "NEXT_PUBLIC_KAKAO_REST_KEY 미설정",
  });

  const kakaoSecret = Boolean(process.env.KAKAO_CLIENT_SECRET?.trim());
  checks.push({
    id: "kakao_client_secret",
    ok: kakaoSecret,
    detail: kakaoSecret
      ? "카카오 Client Secret 설정됨"
      : "KAKAO_CLIENT_SECRET 미설정 (콘솔에서 [사용함]이면 필수)",
  });

  const naverClientId = Boolean(process.env.NEXT_PUBLIC_NAVER_CLIENT_ID?.trim());
  const naverSecret = Boolean(process.env.NAVER_CLIENT_SECRET?.trim());
  checks.push({
    id: "naver_oauth",
    ok: !naverClientId || (naverClientId && naverSecret),
    detail: !naverClientId
      ? "네이버 로그인 미사용 (선택)"
      : naverClientId && naverSecret
        ? "네이버 OAuth 설정됨"
        : "네이버 Client ID/Secret 불완전",
  });

  const firebaseClient = Boolean(
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY?.trim()
      && process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim(),
  );
  checks.push({
    id: "firebase_client",
    ok: firebaseClient,
    detail: firebaseClient
      ? "Firebase 클라이언트 설정됨"
      : "NEXT_PUBLIC_FIREBASE_* 미설정",
  });

  const firebaseAdmin = isFirebaseAdminConfigured();
  checks.push({
    id: "firebase_admin",
    ok: firebaseAdmin,
    detail: firebaseAdmin
      ? "Firebase Admin(JSON) 설정됨 — Custom Token·Firestore Admin 가능"
      : "FIREBASE_SERVICE_ACCOUNT_JSON 미설정 — OAuth 후 Firestore 인증 불가",
  });

  return {
    ok: checks.every((check) => check.ok || check.id === "naver_oauth"),
    checks,
  };
}

/** 배포 도메인 기준 OAuth Redirect URI (콘솔 등록용) */
export function getProductionOAuthRedirects(siteUrl: string) {
  const base = siteUrl.replace(/\/$/, "");
  let firebaseAuthDomain: string | null = null;
  try {
    firebaseAuthDomain = new URL(base).hostname;
  } catch {
    firebaseAuthDomain = null;
  }

  return {
    kakao: `${base}/auth/kakao/callback`,
    naver: `${base}/auth/naver/callback`,
    firebaseAuthorizedDomains: [
      firebaseAuthDomain,
      process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN?.trim() || null,
    ].filter((value, index, list): value is string =>
      Boolean(value) && list.indexOf(value) === index,
    ),
    note:
      "실 사용자는 배포 URL 하나로만 접속합니다. 카카오·네이버 Redirect URI와 Firebase Authorized domains에 위 도메인을 등록하세요. 앱은 접속 주소(window.location.origin)를 OAuth redirect로 자동 사용합니다.",
  };
}
