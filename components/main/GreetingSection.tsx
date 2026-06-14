"use client";

import { useApp } from "@/components/providers/AppProvider";

export function GreetingSection() {
  const { displayName, appMode } = useApp();

  if (appMode === "host") {
    return (
      <section className="mb-4 space-y-1">
        <h2 className="text-2xl font-extrabold leading-tight text-primary">
          호스트님, 이번 주 임장 스케줄을 확인해보세요!
        </h2>
        <p className="text-sm font-medium text-primary/90">
          등록한 매물의 임장 일정을 관리하세요.
        </p>
      </section>
    );
  }

  return (
    <section className="mb-4 space-y-1">
      <h2 className="text-2xl font-extrabold leading-tight text-primary">
        {displayName}님! 집보러가요!
      </h2>
      <p className="text-sm font-medium text-primary/90">
        이번 주 임장 가능한 List입니다!
      </p>
    </section>
  );
}
