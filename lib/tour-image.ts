// Page: Layout-3~7 — 투어 카드 이미지 해석 (동네 선배 업로드 → 관리자 기본 → 플레이스홀더)

import type {
  ApartmentCoverMap,
  ApartmentGalleryMap,
} from "@/types/apartment-photo";
import type { RegisteredProperty } from "@/types/host-property";

export const TOUR_IMAGE_PLACEHOLDER = "/images/apartment-placeholder.svg";

function isUsableUrl(url: string | undefined | null): url is string {
  const trimmed = url?.trim() ?? "";
  if (!trimmed) return false;
  if (trimmed === TOUR_IMAGE_PLACEHOLDER) return false;
  return true;
}

/**
 * 우선순위:
 * 1) 동네 선배 선택 업로드 `photoUrl`
 * 2) 관리자 단지 커버 `apartmentPhotos[kaptCode].coverUrl`
 * 3) 투어에 저장된 `imageUrl` (예전 데이터 / 등록 시점 스냅샷)
 * 4) 플레이스홀더
 */
export function resolveTourImage(
  property: Pick<RegisteredProperty, "photoUrl" | "imageUrl" | "kaptCode">,
  coverMap: ApartmentCoverMap = {},
): string {
  if (isUsableUrl(property.photoUrl)) return property.photoUrl.trim();

  const adminCover = property.kaptCode
    ? coverMap[property.kaptCode]?.trim()
    : undefined;
  if (isUsableUrl(adminCover)) return adminCover;

  if (isUsableUrl(property.imageUrl)) return property.imageUrl.trim();

  return TOUR_IMAGE_PLACEHOLDER;
}

/** 상세/호스트 미디어용 — 동네 선배 사진 + 커버(+ 저장 imageUrl) 중복 제거 */
export function resolveTourImageSources(
  property: Pick<RegisteredProperty, "photoUrl" | "imageUrl" | "kaptCode">,
  coverMap: ApartmentCoverMap = {},
  galleryUrls: string[] = [],
): string[] {
  const primary = resolveTourImage(property, coverMap);
  const extras = galleryUrls.filter(isUsableUrl);
  return Array.from(new Set([primary, ...extras]));
}

export function coverMapFromRecords(
  records: { kaptCode: string; coverUrl: string }[],
): ApartmentCoverMap {
  const map: ApartmentCoverMap = {};
  for (const row of records) {
    const code = row.kaptCode?.trim();
    const url = row.coverUrl?.trim();
    if (code && isUsableUrl(url)) {
      map[code] = url;
    }
  }
  return map;
}

export function galleryMapFromRecords(
  records: { kaptCode: string; galleryUrls?: string[] }[],
): ApartmentGalleryMap {
  const map: ApartmentGalleryMap = {};
  for (const row of records) {
    const code = row.kaptCode?.trim();
    const urls = (row.galleryUrls ?? []).filter(isUsableUrl);
    if (code && urls.length > 0) {
      map[code] = urls;
    }
  }
  return map;
}
