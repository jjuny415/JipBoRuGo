// Server-only — 배포 환경 로그인/OAuth 설정 점검 (비밀값 노출 없음)

/** firebase-admin을 정적으로 불러오지 않는다 — 로드 실패도 점검 결과로 보여주기 위해 */
function isFirebaseAdminConfigured(): boolean {
  return Boolean(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
}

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

  const siteUrl = Boolean(process.env.NEXT_PUBLIC_SITE_URL?.trim());
  checks.push({
    id: "site_url",
    ok: siteUrl,
    detail: siteUrl
      ? "NEXT_PUBLIC_SITE_URL 설정됨 (배포 도메인 고정)"
      : "NEXT_PUBLIC_SITE_URL 미설정 — Vercel에 배포 URL을 넣어 주세요",
  });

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

  const naverPublicId = Boolean(
    process.env.NEXT_PUBLIC_NAVER_CLIENT_ID?.trim(),
  );
  const naverServerId = Boolean(process.env.NAVER_CLIENT_ID?.trim());
  const naverClientId = naverPublicId || naverServerId;
  const naverSecret = Boolean(process.env.NAVER_CLIENT_SECRET?.trim());
  checks.push({
    id: "naver_oauth",
    ok: !naverClientId || (naverClientId && naverSecret),
    detail: !naverClientId
      ? "네이버 로그인 미사용 (선택)"
      : naverClientId && naverSecret
        ? naverPublicId && naverServerId
          ? "네이버 OAuth 설정됨"
          : "네이버 OAuth 설정됨 (Client ID는 PUBLIC/서버 한쪽만 있어도 동작)"
        : "네이버 Client ID 또는 Secret 불완전 — 버튼은 보이는데 토큰 교환이 실패함",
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
      ? "Firebase Admin(JSON) 설정됨 — Custom Token·세션 쿠키·Firestore 동기화 가능"
      : "FIREBASE_SERVICE_ACCOUNT_JSON 미설정 — 배포 로그인·재접속 복구·클라우드 동기화 불가",
  });

  // 네이버·SITE_URL은 선택/배포 단계에서 따로 맞추므로 전체 ok에서 제외하지 않되
  // SITE_URL·필수 OAuth·Firebase는 배포 차단 신호로 본다.
  const requiredIds = new Set([
    "kakao_rest_key",
    "kakao_client_secret",
    "firebase_client",
    "firebase_admin",
  ]);
  return {
    ok: checks
      .filter((check) => requiredIds.has(check.id))
      .every((check) => check.ok),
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
