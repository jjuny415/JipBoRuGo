"use client";

// Page: Layout-7.1 (Host Mode — Host Main)

import { useApplication } from "@/components/providers/ApplicationProvider";
import { useApp } from "@/components/providers/AppProvider";
import { HostPropertyCard } from "@/components/host/HostPropertyCard";
import { AppLink } from "@/components/ui/AppLink";
import { ROUTES } from "@/lib/constants";
import { getAuthUserKey } from "@/lib/tour-card";

export function HostMainList() {
  const { registeredProperties, isHydrated, resetRegistrationDraft } =
    useApplication();
  const { authUser, displayName } = useApp();

  if (!isHydrated) {
    return <div className="flex-1" aria-hidden />;
  }

  const creatorId = getAuthUserKey(authUser);
  const myProperties = creatorId
    ? registeredProperties.filter((p) => p.creatorId === creatorId)
    : [];
  const count = myProperties.length;

  const handleAddClick = () => {
    resetRegistrationDraft();
  };

  return (
    <div className="flex flex-1 flex-col">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-lg font-extrabold text-soft-black">LIST ({count})</h3>
        <AppLink
          href={ROUTES.hostAdd}
          onClick={handleAddClick}
          className="flex h-10 w-10 items-center justify-center rounded-lg text-3xl font-light text-soft-black transition-transform active:scale-95"
          aria-label="동네 투어 추가"
        >
          +
        </AppLink>
      </div>

      {count === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 py-12 text-center">
          <p className="text-sm text-soft-black">
            지금 {displayName}님의 동네 투어를 등록하고, 동네가이드가
            되어보세요!
          </p>
          <AppLink
            href={ROUTES.hostAdd}
            onClick={handleAddClick}
            className="rounded-lg bg-primary px-5 py-2.5 text-sm font-bold text-white"
          >
            동네 투어 등록
          </AppLink>
        </div>
      ) : (
        <ul className="flex flex-col gap-3 pb-2">
          {myProperties.map((property) => (
            <li key={property.id}>
              <HostPropertyCard property={property} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
