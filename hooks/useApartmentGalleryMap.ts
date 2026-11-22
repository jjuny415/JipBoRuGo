"use client";

// Page: Layout-4 / Layout-7.2 — 단지 갤러리(추가 사진) 맵 훅

import { useEffect, useState } from "react";
import {
  APARTMENT_PHOTOS_SYNCED_EVENT,
  loadApartmentGalleryMap,
  refreshApartmentPhotos,
} from "@/lib/apartment-photos-store";
import type { ApartmentGalleryMap } from "@/types/apartment-photo";

export function useApartmentGalleryMap(): ApartmentGalleryMap {
  const [map, setMap] = useState<ApartmentGalleryMap>(() =>
    typeof window === "undefined" ? {} : loadApartmentGalleryMap(),
  );

  useEffect(() => {
    setMap(loadApartmentGalleryMap());
    void refreshApartmentPhotos();

    const onSynced = () => setMap(loadApartmentGalleryMap());
    window.addEventListener(APARTMENT_PHOTOS_SYNCED_EVENT, onSynced);
    return () => {
      window.removeEventListener(APARTMENT_PHOTOS_SYNCED_EVENT, onSynced);
    };
  }, []);

  return map;
}
