// Page: Layout-7.1.x — 호스트 기본 안내 문구

import { normalizeHostWording } from "@/lib/constants";
import type { HostGuideDetail, HostRegistrationDraft } from "@/types/host-property";

export const DEFAULT_ONE_LINE_INTRO = "";
export const DEFAULT_TOUR_DESCRIPTION = "";

export const DEFAULT_HOST_GUIDE: HostGuideDetail = {
  transportationParking:
    "주차 : 단지 내 주차장 / 교통 : 이대역 3번출구, 마포10번 버스",
  meetingPlace: "",
  tourCourseGuide: "단지 브리핑, 커뮤니티·수영장 체험, 동네 산책",
  precautions:
    "현장 사진·영상 촬영은 미리 양해를 구해주세요! 동네 선배의 안내에 따라주세요!",
  hostContact: "편한 신발 복장, 날씨가 덥습니다.",
};

/** 예전 기본값·저장 템플릿 — 미팅 장소 입력란은 공란으로 시작 */
const LEGACY_MEETING_PLACE_VALUES = new Set([
  "마포프레스티지자이 단지 정문 앞 벤치",
  "마포프레스티지자이 단지 내 다온부동산 사무실",
  "단지 정문 앞 벤치",
  "단지 내 안내 데스크",
]);

export function sanitizeMeetingPlace(value: string): string {
  const trimmed = value.trim();
  if (!trimmed || LEGACY_MEETING_PLACE_VALUES.has(trimmed)) {
    return "";
  }
  return value;
}

export function normalizeGuideDetailWording<T extends Partial<HostGuideDetail>>(
  detail: T,
): T {
  const next = { ...detail };
  for (const key of Object.keys(next) as (keyof HostGuideDetail)[]) {
    const value = next[key];
    if (typeof value === "string") {
      next[key] = normalizeHostWording(value) as T[keyof HostGuideDetail];
    }
  }
  return next;
}

/** 예전 투어 소개 예시 — 입력란은 공란으로 시작 */
const LEGACY_ONE_LINE_INTRO = "단지 산책 + 커뮤니티 체험";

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
    tourMateLabel: "동네 선배/실거주자",
    oneLineIntro: DEFAULT_ONE_LINE_INTRO,
    tourDescription: DEFAULT_TOUR_DESCRIPTION,
    tourComponents: [],
    kaptCode: "",
    subwayStation: "",
    useApprovalDate: "",
    imageUrl: "/images/apartment-placeholder.svg",
    pendingSchedules: [],
    guideDetail: { ...DEFAULT_HOST_GUIDE },
    saveGuideDefaults: {
      transportationParking: true,
      meetingPlace: false,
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
    title: "3. 투어 코스 안내",
    checkbox: "기본 안내 문구로 저장",
  },
  precautions: {
    title: "4. 주의 사항",
    checkbox: "기본 안내 문구로 저장",
  },
  hostContact: {
    title: "5. 동네 선배 연락처",
    checkbox: "기본 안내 문구로 저장",
  },
};
