// Page: Layout-5 (Application) — 데이터 모델

export interface ParticipantProfile {
  purpose: string;
  housingType: string;
  ageGroup: string;
  incomeLevel: string;
  /** Layout-3.3 세대 구성 설문 */
  householdComposition: string;
}

export const BLANK_PROFILE: ParticipantProfile = {
  purpose: "-",
  housingType: "-",
  ageGroup: "-",
  incomeLevel: "-",
  householdComposition: "-",
};

export type ProfileField = keyof ParticipantProfile;
