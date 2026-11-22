// Page: Layout-5 (Application) — 데이터 모델

export interface ParticipantProfile {
  purpose: string;
  housingType: string;
  ageGroup: string;
  incomeLevel: string;
  /** Layout-6 미래주민 프로필 — 현 거주지 */
  currentResidence: string;
  /** Layout-6 미래주민 프로필 — 목표 거주지 */
  targetResidence: string;
  /** 세대 구성 (레거시 — 입력 UI 제거됨) */
  householdComposition: string;
}

export const BLANK_PROFILE: ParticipantProfile = {
  purpose: "-",
  housingType: "-",
  ageGroup: "-",
  incomeLevel: "-",
  currentResidence: "-",
  targetResidence: "-",
  householdComposition: "-",
};

export type ProfileField = keyof ParticipantProfile;
