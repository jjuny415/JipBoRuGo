"use client";

// Page: Layout-7.4 / Layout-8 (Host My Page)

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { HostProfileSection } from "@/components/mypage/HostProfileSection";
import { HostScheduleDashboardSection } from "@/components/mypage/HostScheduleDashboardSection";
import { PageTransition } from "@/components/ui/PageTransition";
import { buildHostDisplayProfile } from "@/lib/host-profile";
import { loadHostGuideTemplates, saveHostGuideTemplates } from "@/lib/storage";
import { useApplication } from "@/components/providers/ApplicationProvider";
import type { HostDisplayProfile } from "@/lib/host-profile";

function HostMyPageContent() {
  const searchParams = useSearchParams();
  const view = searchParams.get("view");
  const { registeredProperties, isHydrated } = useApplication();
  const [hostProfile, setHostProfile] = useState<HostDisplayProfile | null>(
    null,
  );

  useEffect(() => {
    if (!isHydrated) return;
    const templates = loadHostGuideTemplates();
    setHostProfile(buildHostDisplayProfile(templates, registeredProperties));
  }, [isHydrated, registeredProperties]);

  const handleUpdateProfile = (patch: Partial<HostDisplayProfile>) => {
    setHostProfile((prev) => {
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

  if (!isHydrated || !hostProfile) {
    return <div className="flex-1" aria-hidden />;
  }

  if (view === "schedule") {
    return (
      <PageTransition>
        <HostScheduleDashboardSection />
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <HostProfileSection
        profile={hostProfile}
        onUpdateProfile={handleUpdateProfile}
      />
    </PageTransition>
  );
}

export function HostMyPage() {
  return (
    <AppShell>
      <Suspense fallback={<div className="flex-1" />}>
        <HostMyPageContent />
      </Suspense>
    </AppShell>
  );
}
