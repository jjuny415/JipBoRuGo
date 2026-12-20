"use client";

// Page: Layout-3 / Layout-3.1~3.2 (메인 페이지 — 첫 장 인사말, 아래로 넘기면 투어 리스트)

import { useRef } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Header } from "@/components/layout/Header";
import { GreetingSection } from "@/components/main/GreetingSection";
import { PropertyList } from "@/components/main/PropertyList";

export function MainPage() {
  const listRef = useRef<HTMLElement>(null);

  return (
    <AppShell fitViewport showHeader={false}>
      <div className="flex min-h-0 flex-1 snap-y snap-mandatory flex-col overflow-y-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <GreetingSection
          onNext={() => listRef.current?.scrollIntoView({ behavior: "smooth" })}
        />
        <section
          ref={listRef}
          className="flex h-full shrink-0 snap-start flex-col"
        >
          <Header />
          <div className="flex min-h-0 flex-1 flex-col px-5 pt-2">
            <PropertyList />
          </div>
        </section>
      </div>
    </AppShell>
  );
}
