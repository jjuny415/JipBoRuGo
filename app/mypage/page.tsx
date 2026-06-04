"use client";

// Page: Layout-6 / Layout-8 (My Page)

import { useApp } from "@/components/providers/AppProvider";
import { MyPage } from "@/components/mypage/MyPage";
import { HostMyPage } from "@/components/mypage/HostMyPage";

export default function Page() {
  const { isHostMode, isHydrated } = useApp();

  if (!isHydrated) {
    return <div className="min-h-dvh bg-white" />;
  }

  return isHostMode ? <HostMyPage /> : <MyPage />;
}
