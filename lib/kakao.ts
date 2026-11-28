// Page: Layout-2 (Login) — 카카오 간편 로그인 (REST OAuth)

export const KAKAO_STATE_KEY = "kakao_oauth_state";

export function createKakaoState(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function getKakaoRedirectUri(): string {
  return `${window.location.origin}/auth/kakao/callback`;
}

/** 카카오 인가 코드 발급 URL (브라우저에서 redirect) — state로 CSRF 방지 */
export function getKakaoAuthorizeUrl(): string {
  const clientId = process.env.NEXT_PUBLIC_KAKAO_REST_KEY ?? "";
  const redirectUri = getKakaoRedirectUri();
  const state = createKakaoState();
  sessionStorage.setItem(KAKAO_STATE_KEY, state);

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    state,
  });
  return `https://kauth.kakao.com/oauth/authorize?${params.toString()}`;
}
