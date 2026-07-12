"use client";

import { useApp } from "@/components/providers/AppProvider";

export function GreetingSection() {
  const { displayName, appMode } = useApp();

  if (appMode === "host") {
    return (
      <section className="mb-4 space-y-1">
        <h2 className="text-2xl font-extrabold leading-tight text-soft-black">
          {displayName}님의 동네.
        </h2>
        <p className="text-sm font-medium text-soft-black/90">
          누군가가 그리는 미래의 그 동네일 수 있습니다. 가이드님의 경험을
          소개해주세요!
        </p>
      </section>
    );
  }

  return (
    <section className="mb-4 space-y-1">
      <h2 className="text-2xl font-extrabold leading-tight text-primary">
        {displayName}님! 집보러 가요!
      </h2>
      <p className="text-sm font-medium text-primary/90">
        투어가 가능한 단지들을 확인해보세요!
      </p>
    </section>
  );
}
