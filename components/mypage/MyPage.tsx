"use client";

// Page: Layout-6 (My Page)

import { AppShell } from "@/components/layout/AppShell";
import { ProfileSection } from "@/components/mypage/ProfileSection";
import { AppliedScheduleSection } from "@/components/mypage/AppliedScheduleSection";
import { PageTransition } from "@/components/ui/PageTransition";

export function MyPage() {
  return (
    <AppShell>
      <PageTransition>
        <ProfileSection />
        <AppliedScheduleSection />
      </PageTransition>
    </AppShell>
  );
}
