"use client";

// Page: Layout-3~7 — 게스트/호스트 모드 전환

import { useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useApp } from "@/components/providers/AppProvider";
import { useApplication } from "@/components/providers/ApplicationProvider";
import { ROUTES } from "@/lib/constants";
import {
  MODE_LEAVE_CONFIRM_MESSAGE,
  shouldConfirmLeaveInputFlow,
} from "@/lib/mode-navigation";

export function useModeSwitch() {
  const router = useRouter();
  const pathname = usePathname();
  const { isHostMode, setHostMode } = useApp();
  const { profile, registrationDraft, selectedScheduleId } = useApplication();

  const confirmLeaveIfNeeded = useCallback(() => {
    if (pathname === ROUTES.home) return true;

    const needsConfirm = shouldConfirmLeaveInputFlow(
      pathname,
      profile,
      registrationDraft,
      selectedScheduleId,
    );

    if (needsConfirm && !window.confirm(MODE_LEAVE_CONFIRM_MESSAGE)) {
      return false;
    }

    return true;
  }, [pathname, profile, registrationDraft, selectedScheduleId]);

  const goHome = useCallback(() => {
    if (!confirmLeaveIfNeeded()) return;
    router.push(ROUTES.home);
  }, [confirmLeaveIfNeeded, router]);

  const switchMode = useCallback(
    (nextHostMode: boolean) => {
      if (nextHostMode === isHostMode) return;

      if (!confirmLeaveIfNeeded()) return;

      setHostMode(nextHostMode);
      router.push(ROUTES.home);
    },
    [isHostMode, confirmLeaveIfNeeded, setHostMode, router],
  );

  const toggleMode = useCallback(() => {
    switchMode(!isHostMode);
  }, [isHostMode, switchMode]);

  return {
    isHostMode,
    switchMode,
    toggleMode,
    goHome,
    confirmLeaveIfNeeded,
  };
}
