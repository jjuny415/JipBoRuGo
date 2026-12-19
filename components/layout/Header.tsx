"use client";

// Page: Layout-3~6.3 — 공통 헤더

import { BrandHomeLink } from "@/components/layout/BrandHomeLink";
import { WriteTourButton } from "@/components/layout/WriteTourButton";

export function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-primary/8 bg-background/90 px-5 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] backdrop-blur-md">
      <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center">
        <span aria-hidden />
        <BrandHomeLink
          iconSize={34}
          textClassName="font-display text-[1.8rem] leading-none brand-wordmark"
        />
        <div className="flex justify-end">
          <WriteTourButton />
        </div>
      </div>
    </header>
  );
}
