"use client";

// Page: Layout-7.1.1~7.1.2 — 호스트 등록 폼 셸

import { AppLink } from "@/components/ui/AppLink";
import { BrandHomeLink } from "@/components/layout/BrandHomeLink";
import { ROUTES } from "@/lib/constants";
import { popButtonGhost, popSectionTitle } from "@/lib/pop-ui";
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
    <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col bg-background">
      <header className="relative sticky top-0 z-20 flex items-center justify-between border-b border-primary/10 bg-background/95 px-5 py-3 pt-[max(0.75rem,env(safe-area-inset-top))] backdrop-blur-sm">
        <AppLink
          href={closeTarget}
          className="flex h-9 w-9 items-center justify-center rounded-full text-2xl font-light text-muted"
          aria-label="닫기"
        >
          ×
        </AppLink>
        <BrandHomeLink
          showName={false}
          iconSize={32}
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-[calc(50%-env(safe-area-inset-top)/2)]"
        />
        <span className="w-9" aria-hidden />
      </header>
      {title ? (
        <div className="border-b border-primary/8 px-5 py-3 text-center">
          <h1 className={popSectionTitle}>{title}</h1>
        </div>
      ) : null}
      <main className="flex flex-1 flex-col px-5 pb-28 pt-5">
        <PageTransition>{children}</PageTransition>
      </main>
      {showBottomTabs ? (
        <nav className="sticky bottom-0 border-t border-primary/10 bg-background px-4 py-2">
          <div className="grid grid-cols-2 gap-2">
            <AppLink
              href={ROUTES.home}
              className={`flex h-12 items-center justify-center text-sm ${popButtonGhost}`}
            >
              투어 LIST
            </AppLink>
            <AppLink
              href={ROUTES.mypage}
              className={`flex h-12 items-center justify-center text-sm ${popButtonGhost}`}
            >
              MY PAGE
            </AppLink>
          </div>
        </nav>
      ) : null}
      <div className="h-[env(safe-area-inset-bottom)] shrink-0 bg-background" />
    </div>
  );
}
