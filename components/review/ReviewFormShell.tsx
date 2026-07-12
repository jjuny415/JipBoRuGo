"use client";

// Page: Layout-6.2 / 6.2.1 — 리뷰 페이지 셸

import { useRouter } from "next/navigation";
import { AppLink } from "@/components/ui/AppLink";
import { BrandHomeLink } from "@/components/layout/BrandHomeLink";
import { PageTransition } from "@/components/ui/PageTransition";

interface ReviewFormShellProps {
  children: React.ReactNode;
  closeHref?: string;
  title?: string;
}

export function ReviewFormShell({
  children,
  closeHref,
  title = "Review",
}: ReviewFormShellProps) {
  const router = useRouter();

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col bg-white">
      <header className="relative sticky top-0 z-20 flex items-center justify-between border-b border-sky-100/80 bg-white px-5 py-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
        {closeHref ? (
          <AppLink
            href={closeHref}
            className="text-2xl font-light text-primary"
            aria-label="닫기"
          >
            ×
          </AppLink>
        ) : (
          <button
            type="button"
            onClick={() => router.back()}
            className="text-2xl font-light text-primary"
            aria-label="닫기"
          >
            ×
          </button>
        )}
        <BrandHomeLink
          showName={false}
          iconSize={32}
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-[calc(50%-env(safe-area-inset-top)/2)]"
        />
        <span className="w-6" aria-hidden />
      </header>
      {title ? (
        <p className="border-b border-sky-50 px-5 py-2 text-center text-sm font-extrabold text-primary">
          {title}
        </p>
      ) : null}
      <main className="flex flex-1 flex-col px-5 pb-28 pt-4">
        <PageTransition>{children}</PageTransition>
      </main>
      <div className="h-[env(safe-area-inset-bottom)] shrink-0 bg-white" />
    </div>
  );
}
