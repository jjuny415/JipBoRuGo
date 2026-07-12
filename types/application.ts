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
  /** Layout-3.3 세대 구성 설문 */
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
