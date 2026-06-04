// Page: Layout-4 (APT Detail) — 더미 아파트 데이터

import type { ApartmentInfo } from "@/types/apartment";

export const SAMPLE_APARTMENT: ApartmentInfo = {
  id: "mapo-prestige-xi",
  name: "마포프레스티지자이",
  address: "서울특별시 마포구 [주소지]",
  district: "마포구",
  totalHouseholds: 1700,
  constructionYearMonth: "2021-05",
  buildingAgeYears: 5,
  floorAreaRatio: 0,
  buildingCoverageRatio: 0,
  tourUnit: "302동 1404호",
  tourMateLabel: "공인중개사 다온 실거주자",
  imageUrl: "/images/apartment-placeholder.svg",
};

export function formatHouseholds(count: number) {
  return `${count.toLocaleString("ko-KR")}세대`;
}

type ConstructionFields = Pick<
  ApartmentInfo,
  "totalHouseholds" | "constructionYearMonth" | "buildingAgeYears"
>;

type RatioFields = Pick<
  ApartmentInfo,
  "floorAreaRatio" | "buildingCoverageRatio"
>;

export function formatConstructionInfo(apartment: ConstructionFields) {
  const [year, month] = apartment.constructionYearMonth.split("-");
  return `${apartment.totalHouseholds.toLocaleString("ko-KR")}세대 | ${year}년 ${month}월 (${apartment.buildingAgeYears}년차)`;
}

export function formatRatio(apartment: RatioFields) {
  const far =
    apartment.floorAreaRatio > 0
      ? `${apartment.floorAreaRatio}%`
      : "OOO%";
  const bcr =
    apartment.buildingCoverageRatio > 0
      ? `${apartment.buildingCoverageRatio}%`
      : "OO%";
  return `용적률 ${far} | 건폐율 ${bcr}`;
}
