// Page: Layout-5 (Application) — 설문 문항 정의

import type { ProfileField } from "@/types/application";

export interface SurveyOption {
  id: string;
  label: string;
}

export interface SurveyQuestion {
  number: number;
  field: ProfileField;
  title: string;
  options: SurveyOption[];
}

export const SURVEY_QUESTIONS: SurveyQuestion[] = [
  {
    number: 1,
    field: "purpose",
    title: "이번 임장, 어떤 마음으로 가시나요?",
    options: [
      {
        id: "urgent",
        label: "급해요! 좋은 매물 나오면 바로 계약할 거예요.",
      },
      {
        id: "survey",
        label: "계약은 해야 하는데, 지역 조사가 필요해요!",
      },
      {
        id: "future",
        label: "미래 이사를 대비해 미리 둘러보고 싶어요!",
      },
      {
        id: "study",
        label: "내 집 마련 공부 열심히! 지역 분석 공부하고 싶어요!",
      },
    ],
  },
  {
    number: 2,
    field: "housingType",
    title: "지금은 어떤 타입의 공간에서 살고 계시나요?",
    options: [
      { id: "own", label: "자가" },
      { id: "rent", label: "전세/월세" },
      { id: "family", label: "가족 동거/기타" },
    ],
  },
  {
    number: 3,
    field: "ageGroup",
    title: "연령대가 어떻게 되시나요?",
    options: [
      { id: "20s", label: "20대 ~ 30대 초반" },
      { id: "30s", label: "30대 중반 ~ 40대 초반" },
      { id: "40s", label: "40대 중반 ~ 50대 초반" },
      { id: "50s", label: "50대 중반 ~ 60대 초반" },
      { id: "60s", label: "60대 중반 이상" },
    ],
  },
  {
    number: 4,
    field: "incomeLevel",
    title: "매물 가이드를 위해 연간 소득의 수준은?",
    options: [
      { id: "under50", label: "5천만 원 이하" },
      { id: "50-80", label: "5천만~8천만 원" },
      { id: "80-100", label: "8천만~1억 원" },
      { id: "100-150", label: "1억~1.5억 원" },
      { id: "over150", label: "1.5억 원 초과" },
    ],
  },
];
