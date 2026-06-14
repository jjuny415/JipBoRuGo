"use client";

// Page: Layout-3~7.1 / Layout-6 / Layout-8 — 하단 탭 바 (홈·일정·프로필)

import { usePathname, useSearchParams } from "next/navigation";
import { ROUTES } from "@/lib/constants";
import { AppLink } from "@/components/ui/AppLink";

const tabs = [
  { href: ROUTES.home, label: "홈" },
  { href: `${ROUTES.mypage}?view=schedule`, label: "일정" },
  { href: `${ROUTES.mypage}?view=profile`, label: "프로필" },
] as const;

function TabIcon({ label }: { label: string }) {
  if (label === "홈") {
    return (
      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
        <path
          fill="currentColor"
          d="M12 3 3 10.5V20a1 1 0 0 0 1 1h6v-6h4v6h6a1 1 0 0 0 1-1v-9.5L12 3z"
        />
      </svg>
    );
  }
  if (label === "일정") {
    return (
      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
        <path
          fill="currentColor"
          d="M7 2a1 1 0 0 1 1 1v1h8V3a1 1 0 1 1 2 0v1h1a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h1V3a1 1 0 0 1 1-1zm12 8H5v8h14v-8z"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
      <path
        fill="currentColor"
        d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm0 2c-4.42 0-8 2.24-8 5v1h16v-1c0-2.76-3.58-5-8-5z"
      />
    </svg>
  );
}

export function BottomTabBar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const view = searchParams.get("view");

  return (
    <nav
      className="sticky bottom-0 z-20 border-t border-gray-100 bg-white px-6 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2"
      aria-label="하단 탭 내비게이션"
    >
      <div className="grid grid-cols-3 gap-1">
        {tabs.map((tab) => {
          const isActive =
            tab.label === "홈"
              ? pathname === ROUTES.home
              : tab.label === "일정"
                ? pathname.startsWith(ROUTES.mypage) && view === "schedule"
                : pathname.startsWith(ROUTES.mypage) &&
                  (view === "profile" || view === null);

          return (
            <AppLink
              key={tab.label}
              href={tab.href}
              className={[
                "flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-bold transition-colors",
                isActive ? "text-primary" : "text-gray-400",
              ].join(" ")}
              aria-current={isActive ? "page" : undefined}
            >
              <TabIcon label={tab.label} />
              {tab.label}
            </AppLink>
          );
        })}
      </div>
    </nav>
  );
}
