// Page: Layout-3.3 — 세대 구성 1회성 팝업 옵션

export const HOUSEHOLD_SURVEY_OPTIONS = [
  "1인가구",
  "부부",
  "가족",
  "육아",
] as const;

export type HouseholdSurveyOption = (typeof HOUSEHOLD_SURVEY_OPTIONS)[number];
