"use client";

// Page: Layout-6.3 (헤더 글쓰기 — 투어 만들기 → Layout-7.1.1)

import { usePathname } from "next/navigation";
import { useApplication } from "@/components/providers/ApplicationProvider";
import { AppLink } from "@/components/ui/AppLink";
import { useLeaveConfirm } from "@/hooks/useLeaveConfirm";
import { ROUTES } from "@/lib/constants";
import { popButton } from "@/lib/pop-ui";

export function WriteTourButton() {
  const pathname = usePathname();
  const { resetRegistrationDraft } = useApplication();
  const confirmLeaveIfNeeded = useLeaveConfirm();

  if (pathname.startsWith(ROUTES.hostAdd)) return null;

  return (
    <AppLink
      href={ROUTES.hostAdd}
      onClick={(e) => {
        if (!confirmLeaveIfNeeded()) {
          e.preventDefault();
          return;
        }
        resetRegistrationDraft();
      }}
      className={`shrink-0 whitespace-nowrap px-3 py-2 text-[12px] ${popButton}`}
      aria-label="동네 투어 만들기 (글쓰기)"
    >
      투어 만들기
    </AppLink>
  );
}
