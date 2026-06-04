"use client";

// Page: Layout-3~7 — 호스트/게스트 모드 전환 토글

import { useModeSwitch } from "@/hooks/useModeSwitch";

export function HostModeToggle() {
  const { isHostMode, switchMode } = useModeSwitch();

  return (
    <label className="flex cursor-pointer items-center gap-2">
      <span className="text-xs font-semibold text-primary whitespace-nowrap">
        {isHostMode ? "게스트 모드로 전환" : "호스트 모드로 전환"}
      </span>
      <span className="relative inline-flex h-7 w-12 shrink-0">
        <input
          type="checkbox"
          className="peer sr-only"
          checked={isHostMode}
          onChange={(e) => switchMode(e.target.checked)}
          aria-label={isHostMode ? "게스트 모드로 전환" : "호스트 모드로 전환"}
        />
        <span className="absolute inset-0 rounded-full bg-primary/30 transition-colors peer-checked:bg-primary" />
        <span className="absolute left-0.5 top-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform peer-checked:translate-x-5" />
      </span>
    </label>
  );
}
