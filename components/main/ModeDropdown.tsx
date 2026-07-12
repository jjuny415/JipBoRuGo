"use client";

// Page: Layout-6.3 (Mode Change — 미래주민/호스트)

import { useEffect, useRef, useState } from "react";
import { useModeSwitch } from "@/hooks/useModeSwitch";
import type { AppMode } from "@/types/user";

const MODE_LABELS: Record<AppMode, string> = {
  guest: "미래주민 모드",
  owner: "Owner 모드",
  host: "동네가이드 모드",
};

// Owner 모드는 현재 숨김 처리 (미래주민/호스트만 노출)
const SELECTABLE_MODES: AppMode[] = ["guest", "host"];

export function ModeDropdown() {
  const { appMode, switchAppMode } = useModeSwitch();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const selectMode = (mode: AppMode) => {
    switchAppMode(mode);
    setOpen(false);
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="rounded-full bg-primary px-3 py-1.5 text-xs font-bold text-white"
        aria-expanded={open}
        aria-haspopup="listbox"
      >
        {MODE_LABELS[appMode]} ∨
      </button>

      {open ? (
        <ul
          role="listbox"
          className="absolute right-0 top-full z-30 mt-1 min-w-[8.5rem] overflow-hidden rounded-lg border border-sky-100 bg-white py-1 shadow-lg"
        >
          {SELECTABLE_MODES.map((mode) => (
            <li key={mode}>
              <button
                type="button"
                role="option"
                aria-selected={appMode === mode}
                onClick={() => selectMode(mode)}
                className={[
                  "block w-full px-4 py-2 text-left text-xs font-semibold",
                  appMode === mode
                    ? "bg-sky-50 text-primary"
                    : "text-gray-700 hover:bg-gray-50",
                ].join(" ")}
              >
                {MODE_LABELS[mode]}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
