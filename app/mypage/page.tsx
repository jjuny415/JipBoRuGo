"use client";

// Page: Layout-4.1 / Layout-6 / Layout-7.4 (My Page)

import { useApp } from "@/components/providers/AppProvider";
import { MyPage } from "@/components/mypage/MyPage";

export default function Page() {
  const { isHydrated } = useApp();

  if (!isHydrated) {
    return <div className="min-h-dvh bg-white" />;
  }

  return <MyPage />;
}
