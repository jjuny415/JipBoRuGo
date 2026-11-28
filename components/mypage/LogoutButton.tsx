"use client";

// Page: Layout-6 (Profile 하단 — 로그아웃)

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/components/providers/AppProvider";
import { ROUTES } from "@/lib/constants";

export function LogoutButton() {
  const { signOut } = useApp();
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const handleLogout = async () => {
    if (busy) return;
    setBusy(true);
    try {
      await signOut();
      router.replace(ROUTES.home);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-10 border-t border-sky-100 pt-6">
      <button
        type="button"
        onClick={() => void handleLogout()}
        disabled={busy}
        className="w-full rounded-xl border border-gray-200 py-3 text-sm font-bold text-gray-500 transition-colors active:bg-gray-50 disabled:opacity-60"
      >
        {busy ? "로그아웃 중…" : "로그아웃"}
      </button>
    </div>
  );
}
