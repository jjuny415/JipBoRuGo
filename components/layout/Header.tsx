"use client";

// Page: Layout-3~6.3 — 공통 헤더

import { BrandHomeLink } from "@/components/layout/BrandHomeLink";
import { ModeDropdown } from "@/components/main/ModeDropdown";

export function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-sky-100/80 bg-white/95 px-5 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] backdrop-blur-sm">
      <div className="flex items-center justify-between gap-3">
        <BrandHomeLink />
        <ModeDropdown />
      </div>
    </header>
  );
}
