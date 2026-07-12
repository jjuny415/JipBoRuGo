"use client";

// Page: Layout-6 / Layout-8 / Layout-9.4 (Profile 하단 — 로그아웃)

import { useRouter } from "next/navigation";
import { useApp } from "@/components/providers/AppProvider";
import { ROUTES } from "@/lib/constants";

export function LogoutButton() {
  const { signOut } = useApp();
  const router = useRouter();

  const handleLogout = () => {
    signOut();
    router.replace(ROUTES.login);
  };

  return (
    <div className="mt-10 border-t border-sky-100 pt-6">
      <button
        type="button"
        onClick={handleLogout}
        className="w-full rounded-xl border border-gray-200 py-3 text-sm font-bold text-gray-500 transition-colors active:bg-gray-50"
      >
        로그아웃
      </button>
    </div>
  );
}
