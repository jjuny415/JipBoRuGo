// Page: Layout-2 (Login) — 네이버 간편 로그인 (REST OAuth)

export const NAVER_STATE_KEY = "naver_oauth_state";

export function getNaverRedirectUri(): string {
  return `${window.location.origin}/auth/naver/callback`;
}

/** CSRF 방지용 state 값 생성 */
export function createNaverState(): string {
  return (
    Math.random().toString(36).slice(2) + Date.now().toString(36)
  );
}

/** 네이버 인가 코드 발급 URL (브라우저에서 redirect) */
export function getNaverAuthorizeUrl(state: string): string {
  const clientId = process.env.NEXT_PUBLIC_NAVER_CLIENT_ID ?? "";
  const params = new URLSearchParams({
    response_type: "code",
    client_id: clientId,
    redirect_uri: getNaverRedirectUri(),
    state,
  });
  return `https://nid.naver.com/oauth2.0/authorize?${params.toString()}`;
}
