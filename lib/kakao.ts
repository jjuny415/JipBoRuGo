// Page: Layout-2 (Login) — 카카오 간편 로그인 (REST OAuth)

/** 카카오 인가 코드 발급 URL (브라우저에서 redirect) */
export function getKakaoAuthorizeUrl(): string {
  const clientId = process.env.NEXT_PUBLIC_KAKAO_REST_KEY ?? "";
  const redirectUri = `${window.location.origin}/auth/kakao/callback`;
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
  });
  return `https://kauth.kakao.com/oauth/authorize?${params.toString()}`;
}

export function getKakaoRedirectUri(): string {
  return `${window.location.origin}/auth/kakao/callback`;
}
