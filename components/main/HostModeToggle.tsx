"use client";

// Page: Layout-3~7 — 호스트/미래주민 모드 전환 (미래주민: Layout-3.1~3.3 pill)

import { useModeSwitch } from "@/hooks/useModeSwitch";

export function HostModeToggle() {
  const { isHostMode, switchMode } = useModeSwitch();

  if (!isHostMode) {
    return (
      <button
        type="button"
        onClick={() => switchMode(true)}
        className="rounded-full bg-primary px-3 py-1.5 text-xs font-bold text-white"
        aria-label="동네가이드 모드로 전환"
      >
        미래주민 모드 ∨
      </button>
    );
  }

  return (
    <label className="flex cursor-pointer items-center gap-2">
      <span className="text-xs font-semibold text-primary whitespace-nowrap">
        미래주민 모드로 전환
      </span>
      <span className="relative inline-flex h-7 w-12 shrink-0">
        <input
          type="checkbox"
          className="peer sr-only"
          checked={isHostMode}
          onChange={(e) => switchMode(e.target.checked)}
          aria-label="미래주민 모드로 전환"
        />
        <span className="absolute inset-0 rounded-full bg-primary/30 transition-colors peer-checked:bg-primary" />
        <span className="absolute left-0.5 top-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform peer-checked:translate-x-5" />
      </span>
    </label>
  );
}
