// Page: Layout-7.1.1 (Section 2) — 국토교통부 공동주택 공공 API (서버 전용)
// data.go.kr / 1613000: 단지 목록 + 기본정보 + 상세정보
// 주의: Route Handler(app/api/apartments/*)에서만 import — DATA_GO_KR_SERVICE_KEY는 서버 전용

import { promises as fs } from "node:fs";
import path from "node:path";

const BASE = "https://apis.data.go.kr/1613000";
const LIST_URL = `${BASE}/AptListService4/getSidoAptList4`;
const BASIS_URL = `${BASE}/AptBasisInfoServiceV5/getAphusBassInfoV5`;
const DETAIL_URL = `${BASE}/AptBasisInfoServiceV5/getAphusDtlInfoV5`;

/** 적재 대상 지역 (서울특별시 = 11) */
const SIDO_CODE = "11";
/** 등록 가능 최소 세대수 (선택 시 검증) */
export const MIN_HOUSEHOLDS = 200;
/** 검색 결과 상한 */
const SEARCH_LIMIT = 20;
/** 서울 전체 단지 수(약 3,388) — 한 페이지로 수집 */
const LIST_PAGE_SIZE = 5000;
const LIST_FETCH_RETRIES = 2;
const LIST_FETCH_TIMEOUT_MS = 25_000;
const LIST_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const SEED_FILE = path.join(process.cwd(), "data/seoul-apartments.json");
const DISK_CACHE_FILE = path.join(process.cwd(), ".cache/seoul-apartments.json");

export interface AptListItem {
  kaptCode: string;
  kaptName: string;
  regionAddress: string;
}

export interface AptSearchHit extends AptListItem {
  totalHouseholds: number;
}

export interface AptDetailInfo {
  kaptCode: string;
  name: string;
  totalHouseholds: number;
  address: string;
  roadAddress: string;
  useApprovalDate: string;
  subwayStation: string;
  subwayLine: string;
}

interface AptListCachePayload {
  version: 1;
  sidoCode: string;
  fetchedAt: string;
  count: number;
  items: AptListItem[];
}

let listCache: { data: AptListItem[]; fetchedAt: number } | null = null;
let listPromise: Promise<AptListItem[]> | null = null;
let refreshPromise: Promise<void> | null = null;

function getServiceKey(): string {
  const key = process.env.DATA_GO_KR_SERVICE_KEY;
  if (!key) {
    throw new Error("DATA_GO_KR_SERVICE_KEY 환경변수가 설정되지 않았습니다.");
  }
  return key;
}

function extractItems(json: unknown): Record<string, unknown>[] {
  const body = (
    json as {
      response?: {
        body?: { items?: unknown; item?: unknown };
      };
    }
  )?.response?.body;
  if (!body) return [];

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
  return items
    .map((item) => {
      const region = [item.as1, item.as2, item.as3, item.as4]
        .map(str)
        .filter(Boolean)
        .join(" ");
      return {
        kaptCode: str(item.kaptCode),
        kaptName: str(item.kaptName),
        regionAddress: region,
      };
    })
    .filter((item) => item.kaptCode && item.kaptName);
}

function normalizeNeedle(query: string): string {
  return query.trim().replace(/\s+/g, "").toLowerCase();
}

async function readCachePayload(
  filePath: string,
): Promise<AptListCachePayload | null> {
  try {
    const raw = await fs.readFile(filePath, "utf-8");
    const parsed = JSON.parse(raw) as AptListCachePayload;
    if (
      parsed?.version === 1
      && Array.isArray(parsed.items)
      && parsed.items.length > 0
    ) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

async function readDiskCache(): Promise<AptListCachePayload | null> {
  return readCachePayload(DISK_CACHE_FILE);
}

async function readSeedCache(): Promise<AptListCachePayload | null> {
  return readCachePayload(SEED_FILE);
}

async function writeDiskCache(data: AptListItem[]): Promise<void> {
  try {
    await fs.mkdir(path.dirname(DISK_CACHE_FILE), { recursive: true });
    const payload: AptListCachePayload = {
      version: 1,
      sidoCode: SIDO_CODE,
      fetchedAt: new Date().toISOString(),
      count: data.length,
      items: data,
    };
    await fs.writeFile(DISK_CACHE_FILE, JSON.stringify(payload), "utf-8");
  } catch {
    // 디스크 캐시 실패는 무시
  }
}

function isFresh(fetchedAt: number): boolean {
  return Date.now() - fetchedAt < LIST_TTL_MS;
}

function cacheFromPayload(payload: AptListCachePayload): AptListItem[] {
  const fetchedAt = Date.parse(payload.fetchedAt);
  listCache = {
    data: payload.items,
    fetchedAt: Number.isNaN(fetchedAt) ? Date.now() : fetchedAt,
  };
  return payload.items;
}

async function fetchListPage(pageNo: number): Promise<AptListItem[]> {
  const params = new URLSearchParams({
    serviceKey: getServiceKey(),
    sidoCode: SIDO_CODE,
    pageNo: String(pageNo),
    numOfRows: String(LIST_PAGE_SIZE),
    _type: "json",
  });

  const res = await fetch(`${LIST_URL}?${params.toString()}`, {
    cache: "no-store",
    signal: AbortSignal.timeout(LIST_FETCH_TIMEOUT_MS),
  });
  if (!res.ok) {
    throw new Error(`단지 목록 조회 실패: ${res.status}`);
  }

  const json = await res.json();
  return mapListItems(extractItems(json));
}

async function fetchAllFromApi(): Promise<AptListItem[]> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= LIST_FETCH_RETRIES; attempt += 1) {
    try {
      return await fetchListPage(1);
    } catch (error) {
      lastError = error;
      if (attempt < LIST_FETCH_RETRIES) {
        await new Promise((resolve) => setTimeout(resolve, 800 * (attempt + 1)));
      }
    }
  }
  throw lastError instanceof Error
    ? lastError
    : new Error("단지 목록 조회 실패");
}

async function refreshListFromApi(): Promise<void> {
  const data = await fetchAllFromApi();
  listCache = { data, fetchedAt: Date.now() };
  await writeDiskCache(data);
}

function scheduleBackgroundRefresh(): void {
  if (refreshPromise) return;
  if (listCache && isFresh(listCache.fetchedAt)) return;

  refreshPromise = (async () => {
    try {
      await refreshListFromApi();
    } catch (error) {
      console.warn("단지 목록 백그라운드 갱신 실패 (기존 캐시 유지):", error);
    } finally {
      refreshPromise = null;
    }
  })();
}

async function resolveListSource(): Promise<AptListItem[]> {
  if (listCache) {
    scheduleBackgroundRefresh();
    return listCache.data;
  }

  const disk = await readDiskCache();
  if (disk) {
    const items = cacheFromPayload(disk);
    scheduleBackgroundRefresh();
    return items;
  }

  const seed = await readSeedCache();
  if (seed) {
    const items = cacheFromPayload(seed);
    scheduleBackgroundRefresh();
    return items;
  }

  const data = await fetchAllFromApi();
  listCache = { data, fetchedAt: Date.now() };
  void writeDiskCache(data);
  return data;
}

async function loadAllApartments(): Promise<AptListItem[]> {
  if (listCache && isFresh(listCache.fetchedAt)) {
    return listCache.data;
  }
  if (listPromise) return listPromise;

  listPromise = resolveListSource();

  try {
    return await listPromise;
  } finally {
    listPromise = null;
  }
}

/** 단지 목록 캐시 사전 적재 (메모리 워밍 — 공공 API는 TTL 만료 시에만 갱신) */
export async function warmUpApartments(): Promise<void> {
  await loadAllApartments();
}

/**
 * 단지명 부분 일치 검색 (서울).
 * 목록은 번들/캐시에서 즉시 필터 — 검색마다 세대수 API를 호출하지 않는다.
 */
export async function searchApartments(
  query: string,
  limit = SEARCH_LIMIT,
): Promise<AptSearchHit[]> {
  const needle = normalizeNeedle(query);
  if (needle.length < 1) return [];

  const all = await loadAllApartments();

  return all
    .filter((apt) =>
      apt.kaptName.replace(/\s+/g, "").toLowerCase().includes(needle),
    )
    .slice(0, limit)
    .map((apt) => ({
      ...apt,
      totalHouseholds: 0,
    }));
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
  const res = await fetch(`${url}?${params.toString()}`, {
    cache: "no-store",
    signal: AbortSignal.timeout(12_000),
  });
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
