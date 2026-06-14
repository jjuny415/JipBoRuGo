"use client";

// Page: Layout-4.1 / Layout-6 / Layout-7.4 / Layout-9.3~9.5 (My Page)

import { useApp } from "@/components/providers/AppProvider";
import { MyPage } from "@/components/mypage/MyPage";
import { HostMyPage } from "@/components/mypage/HostMyPage";
import { OwnerMyPage } from "@/components/mypage/OwnerMyPage";

export default function Page() {
  const { appMode, isHydrated } = useApp();

  if (!isHydrated) {
    return <div className="min-h-dvh bg-white" />;
  }

  if (appMode === "host") {
    return <HostMyPage />;
  }

  if (appMode === "owner") {
    return <OwnerMyPage />;
  }

  return <MyPage />;
}
