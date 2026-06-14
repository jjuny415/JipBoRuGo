"use client";

// Page: Layout-3~9 — 게스트/호스트/오너 모드 전환

import { useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useApp } from "@/components/providers/AppProvider";
import { useApplication } from "@/components/providers/ApplicationProvider";
import { ROUTES } from "@/lib/constants";
import {
  MODE_LEAVE_CONFIRM_MESSAGE,
  shouldConfirmLeaveInputFlow,
} from "@/lib/mode-navigation";
import type { AppMode } from "@/types/user";

export function useModeSwitch() {
  const router = useRouter();
  const pathname = usePathname();
  const { appMode, isHostMode, setAppMode } = useApp();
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

  const switchAppMode = useCallback(
    (nextMode: AppMode) => {
      if (nextMode === appMode) return;
      if (!confirmLeaveIfNeeded()) return;
      setAppMode(nextMode);
      router.push(ROUTES.home);
    },
    [appMode, confirmLeaveIfNeeded, setAppMode, router],
  );

  const switchMode = useCallback(
    (nextHostMode: boolean) => {
      switchAppMode(nextHostMode ? "host" : "guest");
    },
    [switchAppMode],
  );

  const toggleMode = useCallback(() => {
    switchAppMode(isHostMode ? "guest" : "host");
  }, [isHostMode, switchAppMode]);

  return {
    appMode,
    isHostMode,
    switchAppMode,
    switchMode,
    toggleMode,
    goHome,
    confirmLeaveIfNeeded,
  };
}
