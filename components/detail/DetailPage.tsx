"use client";

// Page: Layout-4 (Guest-Imjang List)

import { AppLink } from "@/components/ui/AppLink";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { ApartmentHero } from "@/components/detail/ApartmentHero";
import { ApartmentInfoSection } from "@/components/detail/ApartmentInfoSection";
import { ScheduleSection } from "@/components/detail/ScheduleSection";
import { PageTransition } from "@/components/ui/PageTransition";
import { useApplication } from "@/components/providers/ApplicationProvider";
import { ROUTES } from "@/lib/constants";

function DetailPageContent() {
  const searchParams = useSearchParams();
  const propertyId = searchParams.get("id");
  const { getPropertyById, registeredProperties, isHydrated } = useApplication();

  const registered = propertyId
    ? getPropertyById(propertyId)
    : registeredProperties[0];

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
          <p className="text-sm text-gray-600">
            등록된 임장 매물이 없습니다.
          </p>
          <AppLink
            href={ROUTES.home}
            className="rounded-lg bg-primary px-5 py-2.5 text-sm font-bold text-white"
          >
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
        <ApartmentInfoSection property={registered} />
        <ScheduleSection propertyId={registered.id} />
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
