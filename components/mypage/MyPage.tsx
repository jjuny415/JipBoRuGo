"use client";

// Page: Layout-4.1 / Layout-6 (My Page)

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { ScheduleDashboardSection } from "@/components/mypage/ScheduleDashboardSection";
import { GuestProfileSection } from "@/components/mypage/GuestProfileSection";
import { PageTransition } from "@/components/ui/PageTransition";

function MyPageContent() {
  const searchParams = useSearchParams();
  const view = searchParams.get("view");

  if (view === "schedule") {
    return (
      <PageTransition>
        <ScheduleDashboardSection />
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <GuestProfileSection />
    </PageTransition>
  );
}

export function MyPage() {
  return (
    <AppShell>
      <Suspense fallback={<div className="flex-1" />}>
        <MyPageContent />
      </Suspense>
    </AppShell>
  );
}
