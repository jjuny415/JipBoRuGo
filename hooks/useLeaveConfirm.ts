"use client";

// Page: Layout-3~7 — 입력 중 화면 이탈 확인

import { useCallback } from "react";
import { usePathname } from "next/navigation";
import { useApplication } from "@/components/providers/ApplicationProvider";
import { ROUTES } from "@/lib/constants";
import {
  LEAVE_CONFIRM_MESSAGE,
  shouldConfirmLeaveInputFlow,
} from "@/lib/mode-navigation";

export function useLeaveConfirm() {
  const pathname = usePathname();
  const { registrationDraft } = useApplication();

  return useCallback(() => {
    if (pathname === ROUTES.home) return true;

    const needsConfirm = shouldConfirmLeaveInputFlow(
      pathname,
      registrationDraft,
    );

    if (needsConfirm && !window.confirm(LEAVE_CONFIRM_MESSAGE)) {
      return false;
    }

    return true;
  }, [pathname, registrationDraft]);
}
