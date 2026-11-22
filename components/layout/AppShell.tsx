"use client";

// Page: Layout-3~6 — 공통 앱 셸

import { Suspense } from "react";
import { BottomTabBar } from "@/components/layout/BottomTabBar";
import { Header } from "@/components/layout/Header";

interface AppShellProps {
  children: React.ReactNode;
  showBottomTabs?: boolean;
  /** 화면 높이에 고정 — 내부 스냅 스크롤러(메인 피드)용 */
  fitViewport?: boolean;
}

export function AppShell({
  children,
  showBottomTabs = true,
  fitViewport = false,
}: AppShellProps) {
  return (
    <div
      className={`mx-auto flex w-full max-w-lg flex-col bg-background ${
        fitViewport ? "h-dvh overflow-hidden" : "min-h-dvh"
      }`}
    >
      <Header />
      <main
        className={`flex flex-1 flex-col px-5 pt-2 ${
          fitViewport ? "min-h-0 pb-0" : "pb-4"
        }`}
      >
        {children}
      </main>
      {showBottomTabs ? (
        <Suspense fallback={<div className="h-16 border-t border-primary/5" />}>
          <BottomTabBar />
        </Suspense>
      ) : null}
      <div className="h-[env(safe-area-inset-bottom)] shrink-0 bg-background" />
    </div>
  );
}
