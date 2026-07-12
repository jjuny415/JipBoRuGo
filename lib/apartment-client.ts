// Page: Layout-7.1.1 (Section 2) — 공공 API 클라이언트 호출 헬퍼

export interface AptSearchResult {
  kaptCode: string;
  kaptName: string;
  regionAddress: string;
  totalHouseholds: number;
}

export interface AptDetailResult {
  kaptCode: string;
  name: string;
  totalHouseholds: number;
  address: string;
  roadAddress: string;
  useApprovalDate: string;
  subwayStation: string;
  subwayLine: string;
}

export async function fetchApartmentSearch(
  query: string,
  signal?: AbortSignal,
): Promise<AptSearchResult[]> {
  const res = await fetch(
    `/api/apartments/search?query=${encodeURIComponent(query)}`,
    { signal },
  );
  if (!res.ok) {
    // 502 등 공공 API 권한/네트워크 오류는 "결과 0건"과 구분되어야 함
    throw new Error("APARTMENT_SEARCH_FAILED");
  }
  const json = (await res.json()) as { items?: AptSearchResult[] };
  return json.items ?? [];
}

export async function fetchApartmentDetail(
  kaptCode: string,
): Promise<AptDetailResult | null> {
  const res = await fetch(
    `/api/apartments/detail?kaptCode=${encodeURIComponent(kaptCode)}`,
  );
  if (!res.ok) return null;
  return (await res.json()) as AptDetailResult;
}

/** 지하철 역명·노선 조합 ("역명 (노선)" / 한쪽만 있으면 그 값) */
export function formatSubway(station: string, line: string): string {
  if (station && line) return `${station} (${line})`;
  return station || line || "";
}

/** YYYYMMDD → "YYYY.MM.DD" */
export function formatUseApprovalDate(raw: string): string {
  if (!raw || raw.length < 8) return raw || "";
  return `${raw.slice(0, 4)}.${raw.slice(4, 6)}.${raw.slice(6, 8)}`;
}

/** YYYYMMDD → "YYYY-MM" (기존 단지카드 준공년월 형식) */
export function toYearMonth(raw: string): string {
  if (!raw || raw.length < 6) return "";
  return `${raw.slice(0, 4)}-${raw.slice(4, 6)}`;
}

/** 사용승인 연도 기준 연차 계산 */
export function calcBuildingAge(raw: string): number {
  if (!raw || raw.length < 4) return 0;
  const year = Number.parseInt(raw.slice(0, 4), 10);
  if (Number.isNaN(year)) return 0;
  const age = new Date().getFullYear() - year;
  return age >= 0 ? age : 0;
}
