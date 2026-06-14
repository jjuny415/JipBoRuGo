// Page: Layout-7.1.3 — 호스트 기본 안내 문구

import type { HostGuideDetail, HostRegistrationDraft } from "@/types/host-property";

export const DEFAULT_ONE_LINE_INTRO = "급매, 깔끔한 집";

export const DEFAULT_HOST_GUIDE: HostGuideDetail = {
  transportationParking:
    "주차 : 단지내 주차장, 다온부동산 방문으로 호출 / 교통 : 이대역 3번출구, 마포10번 버스",
  meetingPlace: "마포프레스티지자이 단지 내 다온부동산 사무실",
  tourCourseGuide: "단지 브리핑, 단지투어, 실제 매물 확인",
  precautions:
    "현장 사진·영상 촬영은 미리 양해를 구해주세요! 임장리더인 임장메이트의 통제에 따라주세요!",
  hostContact: "편한 신발 복장, 날씨가 덥습니다.",
};

export const MOCK_SEARCH_RESULT = {
  name: "마포프레스티지자이",
  address: "서울특별시 마포구 상암동",
  district: "마포구",
  totalHouseholds: 1700,
  constructionYearMonth: "2021-05",
  buildingAgeYears: 5,
  floorAreaRatio: 299,
  buildingCoverageRatio: 20,
  imageUrl: "/images/apartment-placeholder.svg",
};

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
    tourMateLabel: "공인호스트/실거주자",
    oneLineIntro: DEFAULT_ONE_LINE_INTRO,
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
    title: "5. 호스트 연락처",
    checkbox: "기본 안내 문구로 저장",
  },
};
