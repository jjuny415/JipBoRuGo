// Page: Layout-3~7 — 단지 커버·갤러리 맵 localStorage + API 동기화

import { STORAGE_KEYS } from "@/lib/constants";
import { coverMapFromRecords, galleryMapFromRecords } from "@/lib/tour-image";
import type {
  ApartmentCoverMap,
  ApartmentGalleryMap,
  ApartmentPhotoRecord,
} from "@/types/apartment-photo";

export const APARTMENT_PHOTOS_SYNCED_EVENT = "zipborugo:apartment-photos-synced";

function isBrowser() {
  return typeof window !== "undefined";
}

function loadMap<T extends object>(key: string): T {
  if (!isBrowser()) return {} as T;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return {} as T;
    const parsed = JSON.parse(raw) as T;
    return parsed && typeof parsed === "object" ? parsed : ({} as T);
  } catch {
    return {} as T;
  }
}

export function loadApartmentCoverMap(): ApartmentCoverMap {
  return loadMap<ApartmentCoverMap>(STORAGE_KEYS.apartmentCoverMap);
}

export function loadApartmentGalleryMap(): ApartmentGalleryMap {
  return loadMap<ApartmentGalleryMap>(STORAGE_KEYS.apartmentGalleryMap);
}

export function saveApartmentCoverMap(map: ApartmentCoverMap) {
  if (!isBrowser()) return;
  localStorage.setItem(STORAGE_KEYS.apartmentCoverMap, JSON.stringify(map));
}

function saveApartmentGalleryMap(map: ApartmentGalleryMap) {
  if (!isBrowser()) return;
  localStorage.setItem(STORAGE_KEYS.apartmentGalleryMap, JSON.stringify(map));
}

let inflight: Promise<void> | null = null;

/** 여러 훅이 동시에 호출해도 요청은 한 번만 보낸다 */
export function refreshApartmentPhotos(): Promise<void> {
  if (inflight) return inflight;

  inflight = (async () => {
    try {
      const res = await fetch("/api/apartment-photos", { cache: "no-store" });
      if (!res.ok) return;

      const data = (await res.json()) as {
        photos?: ApartmentPhotoRecord[];
        covers?: ApartmentCoverMap;
        galleries?: ApartmentGalleryMap;
      };

      saveApartmentCoverMap(
        data.covers && typeof data.covers === "object"
          ? data.covers
          : coverMapFromRecords(data.photos ?? []),
      );
      saveApartmentGalleryMap(
        data.galleries && typeof data.galleries === "object"
          ? data.galleries
          : galleryMapFromRecords(data.photos ?? []),
      );

      if (isBrowser()) {
        window.dispatchEvent(new CustomEvent(APARTMENT_PHOTOS_SYNCED_EVENT));
      }
    } catch {
      // 네트워크 실패 시 localStorage 캐시 유지
    } finally {
      inflight = null;
    }
  })();

  return inflight;
}

export async function refreshApartmentCoverMap(): Promise<ApartmentCoverMap> {
  await refreshApartmentPhotos();
  return loadApartmentCoverMap();
}
