// Page: Layout-2 (Login) — 간편 로그인 인증 모델

export type AuthProviderId = "google" | "kakao" | "naver";

/** 간편 로그인으로 얻는 최소 사용자 식별 정보 */
export interface AuthUser {
  /** provider별 고유 식별자 (google: uid, kakao: id) */
  uid: string;
  provider: AuthProviderId;
  name: string;
  email: string;
  photoURL: string;
}

/** OAuth API — Firebase Custom Token 포함 로그인 응답 */
export interface AuthLoginResponse {
  authUser: AuthUser;
  customToken: string | null;
}
