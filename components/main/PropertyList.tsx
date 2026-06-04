"use client";

// Page: Layout-3 / Layout-7 — 매물 리스트

import { useApp } from "@/components/providers/AppProvider";
import { useApplication } from "@/components/providers/ApplicationProvider";
import { PropertyCard } from "@/components/main/PropertyCard";
import { HostMainList } from "@/components/host/HostMainList";
import { getGuestVisibleProperties } from "@/lib/host-utils";

export function PropertyList() {
  const { isHostMode, isHydrated: appHydrated } = useApp();
  const { registeredProperties, isHydrated: appContextHydrated } =
    useApplication();

  const isHydrated = appHydrated && appContextHydrated;

  if (!isHydrated) {
    return <div className="flex-1" aria-hidden />;
  }

  if (isHostMode) {
    return <HostMainList />;
  }

  const guestProperties = getGuestVisibleProperties(registeredProperties);

  if (guestProperties.length === 0) {
    return <div className="flex-1" />;
  }

  return (
    <ul className="flex flex-1 flex-col gap-3 pb-2">
      {guestProperties.map((property) => (
        <li key={property.id}>
          <PropertyCard property={property} />
        </li>
      ))}
    </ul>
  );
}
