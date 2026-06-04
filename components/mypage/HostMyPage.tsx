"use client";

// Page: Layout-8 (Host Mode 3 - My Page)

import { useEffect, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { HostProfileSection } from "@/components/mypage/HostProfileSection";
import { HostReviewScoreSection } from "@/components/mypage/HostReviewScoreSection";
import { HostCompletedScheduleSection } from "@/components/mypage/HostCompletedScheduleSection";
import { PageTransition } from "@/components/ui/PageTransition";
import { buildHostDisplayProfile } from "@/lib/host-profile";
import { loadHostGuideTemplates } from "@/lib/storage";
import { useApplication } from "@/components/providers/ApplicationProvider";
import type { HostDisplayProfile } from "@/lib/host-profile";

export function HostMyPage() {
  const { registeredProperties, isHydrated } = useApplication();
  const [hostProfile, setHostProfile] = useState<HostDisplayProfile | null>(
    null,
  );

  useEffect(() => {
    if (!isHydrated) return;
    const templates = loadHostGuideTemplates();
    setHostProfile(buildHostDisplayProfile(templates, registeredProperties));
  }, [isHydrated, registeredProperties]);

  if (!isHydrated || !hostProfile) {
    return (
      <AppShell>
        <div className="flex-1" aria-hidden />
      </AppShell>
    );
  }

  return (
    <AppShell>
      <PageTransition>
        <HostProfileSection profile={hostProfile} />
        <HostReviewScoreSection />
        <HostCompletedScheduleSection />
      </PageTransition>
    </AppShell>
  );
}
