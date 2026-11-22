"use client";

// Page: Layout-3~7 — 단지 커버 맵 훅

import { useEffect, useState } from "react";
import {
  APARTMENT_PHOTOS_SYNCED_EVENT,
  loadApartmentCoverMap,
  refreshApartmentCoverMap,
} from "@/lib/apartment-photos-store";
import type { ApartmentCoverMap } from "@/types/apartment-photo";

export function useApartmentCoverMap(): ApartmentCoverMap {
  const [map, setMap] = useState<ApartmentCoverMap>(() =>
    typeof window === "undefined" ? {} : loadApartmentCoverMap(),
  );

  useEffect(() => {
    setMap(loadApartmentCoverMap());
    void refreshApartmentCoverMap().then(setMap);

    const onSynced = () => setMap(loadApartmentCoverMap());
    window.addEventListener(APARTMENT_PHOTOS_SYNCED_EVENT, onSynced);
    return () => {
      window.removeEventListener(APARTMENT_PHOTOS_SYNCED_EVENT, onSynced);
    };
  }, []);

  return map;
}
