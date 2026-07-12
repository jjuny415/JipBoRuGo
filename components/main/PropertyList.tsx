"use client";

// Page: Layout-3.1 / Layout-3.2 / Layout-9 — 모드별 메인 리스트

import { useEffect } from "react";
import { useApp } from "@/components/providers/AppProvider";
import { useApplication } from "@/components/providers/ApplicationProvider";
import { PropertyCard } from "@/components/main/PropertyCard";
import { HostMainList } from "@/components/host/HostMainList";
import { OwnerMainList } from "@/components/owner/OwnerMainList";
import { getGuestVisibleProperties } from "@/lib/host-utils";
import { getAuthUserKey } from "@/lib/tour-card";

export function PropertyList() {
  const { appMode, isHydrated: appHydrated, authUser } = useApp();
  const {
    registeredProperties,
    guestHiddenPropertyIds,
    syncGuestHiddenProperties,
    isHydrated: appContextHydrated,
  } = useApplication();

  const isHydrated = appHydrated && appContextHydrated;

  useEffect(() => {
    if (!isHydrated) return;
    syncGuestHiddenProperties(getAuthUserKey(authUser));
  }, [authUser, isHydrated, syncGuestHiddenProperties]);

  if (!isHydrated) {
    return <div className="flex-1" aria-hidden />;
  }

  if (appMode === "host") {
    return <HostMainList />;
  }

  if (appMode === "owner") {
    return <OwnerMainList />;
  }

  const guestProperties = getGuestVisibleProperties(
    registeredProperties,
    guestHiddenPropertyIds,
  );

  if (guestProperties.length === 0) {
    return <div className="flex-1" aria-label="Layout-3.1 빈 리스트" />;
  }

  return (
    <ul
      className="flex flex-1 flex-col gap-3 pb-2"
      aria-label="Layout-3.2 단지 카드 목록"
    >
      {guestProperties.map((property) => (
        <li key={property.id}>
          <PropertyCard property={property} />
        </li>
      ))}
    </ul>
  );
}
