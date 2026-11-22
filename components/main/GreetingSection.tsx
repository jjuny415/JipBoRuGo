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
      <h2 className="font-display text-[1.65rem] leading-snug text-soft-black">
        이런 동네,{" "}
        <span className="brand-underline text-primary">한 번 가실래요?</span>
      </h2>
    </section>
  );
}
