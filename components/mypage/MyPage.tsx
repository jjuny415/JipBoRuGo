"use client";

// Page: Layout-4.1 / Layout-6 / Layout-7.4 (My Page)

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { ScheduleDashboardSection } from "@/components/mypage/ScheduleDashboardSection";
import { HostScheduleDashboardSection } from "@/components/mypage/HostScheduleDashboardSection";
import { GuestProfileSection } from "@/components/mypage/GuestProfileSection";
import { AppLink } from "@/components/ui/AppLink";
import { PageTransition } from "@/components/ui/PageTransition";
import { ROUTES } from "@/lib/constants";
import { popButton, popButtonGhost } from "@/lib/pop-ui";

const SCHEDULE_TABS = [
  { key: "applied", label: "🎟 신청한 투어" },
  { key: "opened", label: "✏️ 내가 연 투어" },
] as const;

function ScheduleTabs({ active }: { active: "applied" | "opened" }) {
  return (
    <div className="mb-5 grid grid-cols-2 gap-2" role="tablist">
      {SCHEDULE_TABS.map((tab) => {
        const isActive = tab.key === active;
        return (
          <AppLink
            key={tab.key}
            href={`${ROUTES.mypage}?view=schedule&tab=${tab.key}`}
            role="tab"
            aria-selected={isActive}
            className={`py-2 text-center text-xs ${isActive ? popButton : popButtonGhost}`}
          >
            {tab.label}
          </AppLink>
        );
      })}
    </div>
  );
}

function MyPageContent() {
  const searchParams = useSearchParams();
  const view = searchParams.get("view");
  const tab = searchParams.get("tab") === "opened" ? "opened" : "applied";

  if (view === "schedule") {
    return (
      <PageTransition>
        <ScheduleTabs active={tab} />
        {tab === "opened" ? (
          <HostScheduleDashboardSection />
        ) : (
          <ScheduleDashboardSection />
        )}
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
