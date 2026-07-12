// Page: Layout-4 (APT Detail) — 아파트 표시 유틸

import type { ApartmentInfo } from "@/types/apartment";

export function formatHouseholds(count: number) {
  return `${count.toLocaleString("ko-KR")}세대`;
}

type ConstructionFields = Pick<
  ApartmentInfo,
  "totalHouseholds" | "constructionYearMonth" | "buildingAgeYears"
>;

export function formatConstructionInfo(apartment: ConstructionFields) {
  const [year, month] = apartment.constructionYearMonth.split("-");
  return `${apartment.totalHouseholds.toLocaleString("ko-KR")}세대 | ${year}년 ${month}월 (${apartment.buildingAgeYears}년차)`;
}

/** YYYYMMDD → "YYYY.MM.DD" (사용승인일 표시) */
export function formatUseApprovalDate(raw: string): string {
  if (!raw || raw.length < 8) return raw || "";
  return `${raw.slice(0, 4)}.${raw.slice(4, 6)}.${raw.slice(6, 8)}`;
}
