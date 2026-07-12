// Page: Layout-7.1.1 (Section 2) — 국토교통부 공동주택 공공 API (서버 전용)
// data.go.kr / 1613000: 단지 목록 + 기본정보 + 상세정보
// 주의: Route Handler(app/api/apartments/*)에서만 import — DATA_GO_KR_SERVICE_KEY는 서버 전용

import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = "https://apis.data.go.kr/1613000";
// 공동주택 단지 목록제공 서비스 — 시도별 조회(getSidoAptList3)
const LIST_URL = `${BASE}/AptListService3/getSidoAptList3`;
// 공동주택 기본 정보제공 서비스 V4
const BASIS_URL = `${BASE}/AptBasisInfoServiceV4/getAphusBassInfoV4`;
const DETAIL_URL = `${BASE}/AptBasisInfoServiceV4/getAphusDtlInfoV4`;

// ── 검색 필터 정책 ────────────────────────────────────────────
/** 적재 대상 지역 (서울특별시 = 11) */
const SIDO_CODE = "11";
/** 이 세대수 미만 단지는 검색 결과에서 제외 */
const MIN_HOUSEHOLDS = 200;
/** 이름 매칭 후 세대수 확인을 수행할 최대 후보 수 */
const MAX_CANDIDATES = 30;

export interface AptListItem {
  kaptCode: string;
  kaptName: string;
  /** 시도 시군구 읍면 리 조합 주소 */
  regionAddress: string;
}

export interface AptSearchHit extends AptListItem {
  /** 세대수 (기본정보 조회로 채워짐) */
  totalHouseholds: number;
}

export interface AptDetailInfo {
  kaptCode: string;
  name: string;
  /** 세대수 */
  totalHouseholds: number;
  /** 법정동 주소 */
  address: string;
  /** 도로명 주소 */
  roadAddress: string;
  /** 사용승인일 YYYYMMDD */
  useApprovalDate: string;
  /** 지하철역명 */
  subwayStation: string;
  /** 지하철 노선 */
  subwayLine: string;
}

function getServiceKey(): string {
  const key = process.env.DATA_GO_KR_SERVICE_KEY;
  if (!key) {
    throw new Error("DATA_GO_KR_SERVICE_KEY 환경변수가 설정되지 않았습니다.");
  }
  return key;
}

/**
 * data.go.kr 응답에서 item(들)을 안전하게 추출.
 * - 단지목록(getTotalAptList3, JSON): response.body.items = 배열
 * - 단지목록(XML 등): response.body.items.item
 * - 기본/상세정보(V4): response.body.item (단일 객체)
 */
function extractItems(json: unknown): Record<string, unknown>[] {
  const body = (
    json as {
      response?: {
        body?: { items?: unknown; item?: unknown };
      };
    }
  )?.response?.body;
  if (!body) return [];

  // 단지목록 V3(JSON): items가 곧 배열
  if (Array.isArray(body.items)) {
    return body.items as Record<string, unknown>[];
  }

  const item =
    (body.items as { item?: unknown } | undefined)?.item ?? body.item;
  if (!item) return [];

  return Array.isArray(item)
    ? (item as Record<string, unknown>[])
    : [item as Record<string, unknown>];
}

function str(value: unknown): string {
  return value === null || value === undefined ? "" : String(value).trim();
}

function mapListItems(items: Record<string, unknown>[]): AptListItem[] {
  return items.map((item) => {
    const region = [item.as1, item.as2, item.as3, item.as4]
      .map(str)
      .filter(Boolean)
      .join(" ");
    return {
      kaptCode: str(item.kaptCode),
      kaptName: str(item.kaptName),
      regionAddress: region,
    };
  });
}

// 공공 API가 큰 numOfRows에서 504를 반환하므로 페이지를 분할 수집
const LIST_PAGE_SIZE = 5000;

async function fetchListPage(
  pageNo: number,
): Promise<{ items: AptListItem[]; totalCount: number }> {
  const params = new URLSearchParams({
    serviceKey: getServiceKey(),
    sidoCode: SIDO_CODE,
    pageNo: String(pageNo),
    numOfRows: String(LIST_PAGE_SIZE),
    _type: "json",
  });

  const res = await fetch(`${LIST_URL}?${params.toString()}`, {
    cache: "no-store",
    signal: AbortSignal.timeout(45000),
  });
  if (!res.ok) {
    throw new Error(`단지 목록 조회 실패: ${res.status}`);
  }

  const json = await res.json();
  const items = mapListItems(extractItems(json));
  const totalCount = Number(
    (json as { response?: { body?: { totalCount?: number } } })?.response?.body
      ?.totalCount ?? items.length,
  );
  return { items, totalCount };
}

// ── 전체 단지 목록 캐시 (메모리 + 디스크, 12시간 TTL) ──────────────
let listCache: { data: AptListItem[]; fetchedAt: number } | null = null;
let listPromise: Promise<AptListItem[]> | null = null;
const LIST_TTL_MS = 12 * 60 * 60 * 1000;
const DISK_CACHE_FILE = path.join(
  os.tmpdir(),
  `zipborugo-apt-list-sido${SIDO_CODE}.json`,
);

async function readDiskCache(): Promise<AptListItem[] | null> {
  try {
    const stat = await fs.stat(DISK_CACHE_FILE);
    if (Date.now() - stat.mtimeMs > LIST_TTL_MS) return null;
    const raw = await fs.readFile(DISK_CACHE_FILE, "utf-8");
    const data = JSON.parse(raw) as AptListItem[];
    return Array.isArray(data) && data.length > 0 ? data : null;
  } catch {
    return null;
  }
}

async function writeDiskCache(data: AptListItem[]): Promise<void> {
  try {
    await fs.writeFile(DISK_CACHE_FILE, JSON.stringify(data), "utf-8");
  } catch {
    // 디스크 캐시 실패는 무시(메모리 캐시로 동작)
  }
}

async function fetchAllFromApi(): Promise<AptListItem[]> {
  const first = await fetchListPage(1);
  const totalPages = Math.max(1, Math.ceil(first.totalCount / LIST_PAGE_SIZE));

  let data = first.items;
  if (totalPages > 1) {
    const rest = await Promise.all(
      Array.from({ length: totalPages - 1 }, (_, i) => fetchListPage(i + 2)),
    );
    data = rest.reduce((acc, page) => acc.concat(page.items), data);
  }
  return data;
}

async function loadAllApartments(): Promise<AptListItem[]> {
  if (listCache && Date.now() - listCache.fetchedAt < LIST_TTL_MS) {
    return listCache.data;
  }
  // 동시 요청이 들어와도 한 번만 적재
  if (listPromise) return listPromise;

  listPromise = (async () => {
    // 1) 디스크 캐시 우선 (서버 재시작 후에도 즉시 로드)
    const disk = await readDiskCache();
    if (disk) {
      listCache = { data: disk, fetchedAt: Date.now() };
      return disk;
    }

    // 2) 공공 API에서 전체 적재 후 메모리+디스크 캐싱
    const data = await fetchAllFromApi();
    listCache = { data, fetchedAt: Date.now() };
    void writeDiskCache(data);
    return data;
  })();

  try {
    return await listPromise;
  } finally {
    listPromise = null;
  }
}

/** 단지 목록 캐시 사전 적재 (페이지 진입 시 prefetch용) */
export async function warmUpApartments(): Promise<void> {
  await loadAllApartments();
}

// 단지별 세대수 캐시 (검색 시 반복 조회 방지)
const householdCache = new Map<string, number>();

async function fetchHouseholds(kaptCode: string): Promise<number> {
  const cached = householdCache.get(kaptCode);
  if (cached !== undefined) return cached;
  try {
    const item = await fetchSingle(BASIS_URL, kaptCode);
    const n = Number.parseFloat(str(item.kaptdaCnt));
    const households = Number.isNaN(n) ? 0 : Math.round(n);
    householdCache.set(kaptCode, households);
    return households;
  } catch {
    return 0;
  }
}

/**
 * 단지명 부분 일치 검색 (서울 지역, 세대수 200+ 만).
 * 이름 매칭 후보의 기본정보를 병렬 조회해 세대수로 필터링한다.
 */
export async function searchApartments(
  query: string,
  limit = 20,
): Promise<AptSearchHit[]> {
  const trimmed = query.trim();
  if (trimmed.length < 1) return [];

  const all = await loadAllApartments();
  const needle = trimmed.replace(/\s+/g, "").toLowerCase();

  const matched = all
    .filter((apt) =>
      apt.kaptName.replace(/\s+/g, "").toLowerCase().includes(needle),
    )
    .slice(0, MAX_CANDIDATES);

  const withHouseholds = await Promise.all(
    matched.map(async (apt) => ({
      ...apt,
      totalHouseholds: await fetchHouseholds(apt.kaptCode),
    })),
  );

  return withHouseholds
    .filter((apt) => apt.totalHouseholds >= MIN_HOUSEHOLDS)
    .slice(0, limit);
}

async function fetchSingle(
  url: string,
  kaptCode: string,
): Promise<Record<string, unknown>> {
  const params = new URLSearchParams({
    serviceKey: getServiceKey(),
    kaptCode,
    _type: "json",
  });
  const res = await fetch(`${url}?${params.toString()}`, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`단지 정보 조회 실패: ${res.status}`);
  }
  const json = await res.json();
  const items = extractItems(json);
  return items[0] ?? {};
}

/** 단지코드로 기본정보 + 상세정보(지하철)를 합쳐서 반환 */
export async function getApartmentDetail(
  kaptCode: string,
): Promise<AptDetailInfo> {
  const [basis, detail] = await Promise.all([
    fetchSingle(BASIS_URL, kaptCode),
    fetchSingle(DETAIL_URL, kaptCode).catch(
      () => ({}) as Record<string, unknown>,
    ),
  ]);

  const households = Number.parseFloat(str(basis.kaptdaCnt));

  return {
    kaptCode,
    name: str(basis.kaptName),
    totalHouseholds: Number.isNaN(households) ? 0 : Math.round(households),
    address: str(basis.kaptAddr),
    roadAddress: str(basis.doroJuso),
    useApprovalDate: str(basis.kaptUsedate),
    subwayStation: str(detail.subwayStation),
    subwayLine: str(detail.subwayLine),
  };
}
