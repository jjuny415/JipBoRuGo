"use client";

// Page: Layout-9.3 / Layout-9.4 / Layout-9.5 (Owner My Page)

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { OwnerProfileSection } from "@/components/mypage/OwnerProfileSection";
import { OwnerScheduleDashboardSection } from "@/components/mypage/OwnerScheduleDashboardSection";
import { PageTransition } from "@/components/ui/PageTransition";
import { buildHostDisplayProfile } from "@/lib/host-profile";
import { loadHostGuideTemplates, saveHostGuideTemplates } from "@/lib/storage";
import { useApplication } from "@/components/providers/ApplicationProvider";
import type { HostDisplayProfile } from "@/lib/host-profile";

function OwnerMyPageContent() {
  const searchParams = useSearchParams();
  const view = searchParams.get("view");
  const { registeredProperties, isHydrated } = useApplication();
  const [ownerProfile, setOwnerProfile] = useState<HostDisplayProfile | null>(
    null,
  );

  useEffect(() => {
    if (!isHydrated) return;
    const templates = loadHostGuideTemplates();
    setOwnerProfile(buildHostDisplayProfile(templates, registeredProperties));
  }, [isHydrated, registeredProperties]);

  const handleUpdateProfile = (patch: Partial<HostDisplayProfile>) => {
    setOwnerProfile((prev) => {
      if (!prev) return prev;
      const next = { ...prev, ...patch };
      saveHostGuideTemplates({
        transportationParking: prev.transportationParking,
        meetingPlace: next.meetingPlace,
        tourCourseGuide: prev.tourCourseGuide,
        precautions: prev.precautions,
        hostContact: next.phone,
      });
      return next;
    });
  };

  if (!isHydrated || !ownerProfile) {
    return <div className="flex-1" aria-hidden />;
  }

  if (view === "schedule") {
    return (
      <PageTransition>
        <OwnerScheduleDashboardSection />
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <OwnerProfileSection
        profile={ownerProfile}
        onUpdateProfile={handleUpdateProfile}
      />
    </PageTransition>
  );
}

export function OwnerMyPage() {
  return (
    <AppShell>
      <Suspense fallback={<div className="flex-1" />}>
        <OwnerMyPageContent />
      </Suspense>
    </AppShell>
  );
}
