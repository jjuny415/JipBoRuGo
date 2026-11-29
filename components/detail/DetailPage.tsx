"use client";

// Page: Layout-4 — 투어 상세

import { useEffect } from "react";
import { AppLink } from "@/components/ui/AppLink";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { ApartmentHero } from "@/components/detail/ApartmentHero";
import { ScheduleSection } from "@/components/detail/ScheduleSection";
import { TourExperienceHero } from "@/components/experience/TourExperienceHero";
import { PageTransition } from "@/components/ui/PageTransition";
import { useApplication } from "@/components/providers/ApplicationProvider";
import { ROUTES } from "@/lib/constants";
import { getComplexKey } from "@/lib/tour-card";
import { trackEvent } from "@/lib/analytics";
import { useApp } from "@/components/providers/AppProvider";
import { popButton } from "@/lib/pop-ui";

function DetailPageContent() {
  const searchParams = useSearchParams();
  const propertyId = searchParams.get("id");
  const { getPropertyById, registeredProperties, isHydrated } = useApplication();
  const { appMode } = useApp();

  const registered = propertyId
    ? getPropertyById(propertyId)
    : registeredProperties[0];

  const complexKey = registered ? getComplexKey(registered) : null;
  const complexTourIds = registeredProperties
    .filter((p) => complexKey !== null && getComplexKey(p) === complexKey)
    .map((p) => p.id);

  useEffect(() => {
    if (!registered) return;
    trackEvent(
      "property_view",
      {
        propertyId: registered.id,
        propertyName: registered.name,
        district: registered.district,
      },
      appMode,
    );
  }, [registered?.id, appMode]);

  if (!isHydrated) {
    return (
      <AppShell>
        <div className="flex-1" aria-hidden />
      </AppShell>
    );
  }

  if (!registered) {
    return (
      <AppShell>
        <div className="flex flex-1 flex-col items-center justify-center gap-4 py-12 text-center">
          <p className="text-sm font-bold text-gray-600">
            아직 열린 투어가 없어요.
          </p>
          <AppLink href={ROUTES.home} className={`px-5 py-2.5 ${popButton}`}>
            메인으로
          </AppLink>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <PageTransition className="pb-2">
        <ApartmentHero property={registered} />
        <TourExperienceHero property={registered} />
        <ScheduleSection propertyIds={complexTourIds} />
      </PageTransition>
    </AppShell>
  );
}

export function DetailPage() {
  return (
    <Suspense fallback={<AppShell><div className="flex-1" /></AppShell>}>
      <DetailPageContent />
    </Suspense>
  );
}
