"use client";

// Page: Layout-6.2 / 6.2.1 — 리뷰 페이지 셸

import { useRouter } from "next/navigation";
import { AppLink } from "@/components/ui/AppLink";
import { PageTransition } from "@/components/ui/PageTransition";

interface ReviewFormShellProps {
  children: React.ReactNode;
  closeHref?: string;
}

export function ReviewFormShell({ children, closeHref }: ReviewFormShellProps) {
  const router = useRouter();

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col bg-white">
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-sky-100/80 bg-white px-5 py-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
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
        <h1 className="text-base font-extrabold text-primary">Review</h1>
        <span className="w-6" />
      </header>
      <main className="flex flex-1 flex-col px-5 pb-28 pt-4">
        <PageTransition>{children}</PageTransition>
      </main>
      <div className="h-[env(safe-area-inset-bottom)] shrink-0 bg-white" />
    </div>
  );
}
