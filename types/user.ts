export type AppMode = "guest" | "host";

export type UserRole = "participant" | "host";

export interface UserProfile {
  displayName: string;
  role: UserRole;
}

/** Layout-1 온보딩에서 입력하는 최초 사용자 정보 */
export interface UserInfo {
  name: string;
  /** 기본 역할 = 최초 진입 모드 */
  role: AppMode;
  phone: string;
  /** 이용약관·개인정보 처리방침 동의 시각 (ISO) */
  legalConsentAt?: string;
}
