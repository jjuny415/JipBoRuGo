// Page: Layout-4 (APT Detail) — 데이터 모델

/** 공공데이터 API 연동 시 그대로 매핑 가능한 아파트 상세 모델 */
export interface ApartmentInfo {
  id: string;
  name: string;
  address: string;
  district: string;
  totalHouseholds: number;
  constructionYearMonth: string;
  buildingAgeYears: number;
  floorAreaRatio: number;
  buildingCoverageRatio: number;
  tourUnit: string;
  tourMateLabel: string;
  imageUrl: string;
}
