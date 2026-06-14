"use client";

// Page: Layout-3~6 — 공통 앱 셸

import { Suspense } from "react";
import { BottomTabBar } from "@/components/layout/BottomTabBar";
import { Header } from "@/components/layout/Header";

interface AppShellProps {
  children: React.ReactNode;
  showBottomTabs?: boolean;
}

export function AppShell({ children, showBottomTabs = true }: AppShellProps) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col bg-white">
      <Header />
      <main className="flex flex-1 flex-col px-5 pb-4 pt-2">{children}</main>
      {showBottomTabs ? (
        <Suspense fallback={<div className="h-16 border-t border-gray-100" />}>
          <BottomTabBar />
        </Suspense>
      ) : null}
      <div className="h-[env(safe-area-inset-bottom)] shrink-0 bg-white" />
    </div>
  );
}
