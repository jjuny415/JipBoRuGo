// Page: Layout-3.2 / Layout-7.1 — 경험 투어 카드 카피·메타 (Phase 1)

import { DEFAULT_HOST_NAME } from "@/lib/constants";
import { DEFAULT_ONE_LINE_INTRO } from "@/lib/host-defaults";
import type {
  HostPropertySchedule,
  RegisteredProperty,
} from "@/types/host-property";

const EXPERIENCE_TITLES: Record<string, string> = {
  커뮤니티센터: "수영장·커뮤니티, 가봤니?",
  헬스장: "헬스·커뮤니티, 직접 보러 갈래?",
  키즈카페: "아이와 살 동네, 먼저 경험해 볼래?",
  "학군 중·고등학교": "학군만큼 중요한 동네 분위기",
  "단지 내부": "단지 안쪽, 입주민만 아는 동선",
  "교통(지하철/버스)": "출퇴근길, 직접 걸어볼까?",
  "학군 초등학교": "아이 키우기 좋은 동네, 함께 걸어요",
  "거주자 인터뷰": "실거주자에게 듣는 이 동네 이야기",
};

export const HIGHLIGHT_ICONS: Record<string, string> = {
  커뮤니티센터: "🏊",
  헬스장: "🏋️",
  키즈카페: "👶",
  "학군 중·고등학교": "🎓",
  "단지 내부": "🏢",
  "교통(지하철/버스)": "🚇",
  "학군 초등학교": "🏫",
  "거주자 인터뷰": "💬",
};

/** 투어 제목 — 한 줄 소개(제목) 우선, 없으면 코스 기반 카피 */
export function buildExperienceTitle(property: RegisteredProperty): string {
  const intro = property.oneLineIntro?.trim();
  if (intro && intro !== DEFAULT_ONE_LINE_INTRO) {
    return intro;
  }

  const components = property.tourComponents ?? [];
  for (const name of components) {
    const title = EXPERIENCE_TITLES[name];
    if (title) return title;
  }

  const place = property.district?.trim() || property.name;
  return `${place} 동네, 실거주자와 함께 걸어요`;
}

export function buildExperienceSubtitle(property: RegisteredProperty): string {
  const parts = [property.name, property.district].filter(Boolean);
  return parts.join(" · ");
}

export function getOpenSchedules(
  property: RegisteredProperty,
): HostPropertySchedule[] {
  return property.schedules.filter(
    (s) => s.status === "pending" && s.enrolledCount < s.capacity,
  );
}

export function getTotalRemainingSpots(property: RegisteredProperty): number {
  return getOpenSchedules(property).reduce(
    (sum, s) => sum + (s.capacity - s.enrolledCount),
    0,
  );
}

export function getNextOpenSchedule(
  property: RegisteredProperty,
): HostPropertySchedule | undefined {
  return getOpenSchedules(property)[0];
}

export function formatRemainingLabel(remaining: number): string {
  if (remaining <= 0) return "모집 마감";
  if (remaining === 1) return "단 1자리";
  if (remaining <= 3) return `단 ${remaining}자리`;
  return `${remaining}자리 남음`;
}

export function getTourHighlights(components: string[], limit = 4): string[] {
  return components.slice(0, limit);
}

const PORTAL_ONLY: Record<string, string> = {
  커뮤니티센터: "수영장·커뮤니티, 직접 눈으로!",
  헬스장: "헬스·라운지, 현장 온기",
  키즈카페: "아이 동반, 동네 체감",
  "단지 내부": "입주민만 아는 동선",
  "거주자 인터뷰": "실거주자만 아는 이야기",
  "교통(지하철/버스)": "출퇴근길, 직접 걸어보기",
};

/** 사진·앱으로는 못 보는 하이라이트 3가지 */
export function buildPortalOnlyHighlights(
  components: string[],
  limit = 3,
): string[] {
  const hits: string[] = [];
  for (const name of components) {
    const line = PORTAL_ONLY[name];
    if (line) hits.push(line);
    if (hits.length >= limit) break;
  }
  while (hits.length < limit && hits.length < components.length) {
    const extra = components[hits.length];
    if (extra) hits.push(`${extra} 현장 체험`);
    else break;
  }
  if (hits.length === 0) {
    return ["실거주 동네 선배와 함께 걷기", "커뮤니티·단지 내부", "동네 골목 분위기"];
  }
  return hits.slice(0, limit);
}

export function buildGuideIntro(property: RegisteredProperty): string {
  const name = property.creatorName?.trim();
  const intro =
    property.oneLineIntro?.trim() &&
    property.oneLineIntro !== DEFAULT_ONE_LINE_INTRO
      ? property.oneLineIntro
      : "오늘은 제가 살아본 동네를 같이 걸어볼 거예요. 사진으로는 알 수 없는 것들까지!";
  const greeting = name ? `${name}이에요` : `${DEFAULT_HOST_NAME}예요`;
  return `안녕! ${greeting}. ${intro}`;
}
