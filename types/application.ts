// Page: Layout-5 (Application) — 데이터 모델

export interface ParticipantProfile {
  purpose: string;
  housingType: string;
  ageGroup: string;
  incomeLevel: string;
}

export const BLANK_PROFILE: ParticipantProfile = {
  purpose: "-",
  housingType: "-",
  ageGroup: "-",
  incomeLevel: "-",
};

export type ProfileField = keyof ParticipantProfile;
