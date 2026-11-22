"use client";

// Page: Layout-3 / Layout-3.1~3.2 (메인 페이지)

import { AppShell } from "@/components/layout/AppShell";
import { GreetingSection } from "@/components/main/GreetingSection";
import { PropertyList } from "@/components/main/PropertyList";

export function MainPage() {
  return (
    <AppShell fitViewport>
      <GreetingSection />
      <PropertyList />
    </AppShell>
  );
}
