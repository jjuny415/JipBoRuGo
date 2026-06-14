"use client";

// Page: Layout-7.1.1~7.1.3 — 호스트 등록 폼 셸

import { AppLink } from "@/components/ui/AppLink";
import { ROUTES } from "@/lib/constants";
import { PageTransition } from "@/components/ui/PageTransition";

interface HostFormShellProps {
  title: string;
  children: React.ReactNode;
  showBottomTabs?: boolean;
  closeHref?: string;
}

export function HostFormShell({
  title,
  children,
  showBottomTabs = false,
  closeHref,
}: HostFormShellProps) {
  const closeTarget = closeHref ?? ROUTES.home;

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col bg-white">
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-sky-100/80 bg-white px-5 py-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <AppLink
          href={closeTarget}
          className="text-2xl font-light text-primary"
          aria-label="닫기"
        >
          ×
        </AppLink>
        <h1 className="text-base font-extrabold text-primary">{title}</h1>
        <span className="w-6" />
      </header>
      <main className="flex flex-1 flex-col px-5 pb-28 pt-4">
        <PageTransition>{children}</PageTransition>
      </main>
      {showBottomTabs ? (
        <nav className="sticky bottom-0 border-t border-sky-200 bg-white px-4 py-2">
          <div className="grid grid-cols-2 gap-2">
            <AppLink
              href={ROUTES.home}
              className="flex h-12 items-center justify-center rounded-t-2xl border-2 border-sky-300 bg-sky-50/60 text-sm font-extrabold text-primary"
            >
              매물 LIST
            </AppLink>
            <AppLink
              href={ROUTES.mypage}
              className="flex h-12 items-center justify-center rounded-t-2xl border-2 border-sky-200 text-sm font-extrabold text-primary/80"
            >
              MY PAGE
            </AppLink>
          </div>
        </nav>
      ) : null}
      <div className="h-[env(safe-area-inset-bottom)] shrink-0 bg-white" />
    </div>
  );
}
