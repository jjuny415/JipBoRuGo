export type AppMode = "guest" | "host" | "owner";

export type UserRole = "participant" | "host" | "owner";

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
}
