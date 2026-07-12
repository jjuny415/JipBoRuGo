// Page: Layout-7.1.x — 호스트 기본 안내 문구

import type { HostGuideDetail, HostRegistrationDraft } from "@/types/host-property";

export const DEFAULT_ONE_LINE_INTRO = "";

export const DEFAULT_HOST_GUIDE: HostGuideDetail = {
  transportationParking:
    "주차 : 단지내 주차장, 다온부동산 방문으로 호출 / 교통 : 이대역 3번출구, 마포10번 버스",
  meetingPlace: "",
  tourCourseGuide: "단지 브리핑, 단지투어, 실제 매물 확인",
  precautions:
    "현장 사진·영상 촬영은 미리 양해를 구해주세요! 동네가이드의 안내에 따라주세요!",
  hostContact: "편한 신발 복장, 날씨가 덥습니다.",
};

/** 예전 기본값·저장 템플릿 — 미팅 장소 입력란은 공란으로 시작 */
const LEGACY_MEETING_PLACE_VALUES = new Set([
  "마포프레스티지자이 단지 내 다온부동산 사무실",
  "단지 내 부동산 사무실",
]);

export function sanitizeMeetingPlace(value: string): string {
  const trimmed = value.trim();
  if (!trimmed || LEGACY_MEETING_PLACE_VALUES.has(trimmed)) {
    return "";
  }
  return value;
}

/** 예전 투어 소개 예시 — 입력란은 공란으로 시작 */
const LEGACY_ONE_LINE_INTRO = "급매, 깔끔한 집";

export function sanitizeOneLineIntro(value: string): string {
  const trimmed = value.trim();
  if (!trimmed || trimmed === LEGACY_ONE_LINE_INTRO) {
    return "";
  }
  return value;
}

export function createEmptyDraft(): HostRegistrationDraft {
  return {
    searchQuery: "",
    name: "",
    address: "",
    district: "",
    totalHouseholds: 0,
    constructionYearMonth: "",
    buildingAgeYears: 0,
    floorAreaRatio: 0,
    buildingCoverageRatio: 0,
    tourUnit: "",
    isTourUnitPrivate: true,
    tourMateLabel: "공인동네가이드/실거주자",
    oneLineIntro: DEFAULT_ONE_LINE_INTRO,
    tourComponents: [],
    kaptCode: "",
    subwayStation: "",
    useApprovalDate: "",
    imageUrl: "/images/apartment-placeholder.svg",
    pendingSchedules: [],
    guideDetail: { ...DEFAULT_HOST_GUIDE },
    saveGuideDefaults: {
      transportationParking: true,
      meetingPlace: true,
      tourCourseGuide: true,
      precautions: true,
      hostContact: true,
    },
  };
}

export const GUIDE_FIELD_LABELS: Record<
  keyof HostGuideDetail,
  { title: string; checkbox: string }
> = {
  transportationParking: {
    title: "1. 교통 및 주차",
    checkbox: "교통 및 주차 기본 안내로 저장",
  },
  meetingPlace: {
    title: "2. 미팅 장소",
    checkbox: "기본 미팅 장소로 저장하기",
  },
  tourCourseGuide: {
    title: "3. 임장 코스 안내",
    checkbox: "기본 안내 문구로 저장",
  },
  precautions: {
    title: "4. 주의 사항",
    checkbox: "기본 안내 문구로 저장",
  },
  hostContact: {
    title: "5. 동네가이드 연락처",
    checkbox: "기본 안내 문구로 저장",
  },
};
