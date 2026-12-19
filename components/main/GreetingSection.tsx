"use client";

// Page: Layout-3 (메인 인사말)

import { useApp } from "@/components/providers/AppProvider";

export function GreetingSection() {
  const { displayName } = useApp();

  return (
    <section className="mb-5 pop-in">
      <p className="mb-1 text-[12px] font-semibold tracking-wide text-primary">
        hello, {displayName}
      </p>
      <h2 className="font-display text-[1.35rem] leading-snug text-soft-black">
        부동산 거래 없이, 정당한 집구경.{" "}
        <span className="brand-underline text-primary">
          내가 살고 싶은 그 단지, 지금 보러 가세요!
        </span>
      </h2>
    </section>
  );
}
