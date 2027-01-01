"use client";

// Page: Layout-3 (메인 첫 장 — 로고·인사말만)

import Image from "next/image";
import { AddToHomeButton } from "@/components/main/AddToHomeButton";
import { APP_NAME } from "@/lib/constants";

export function GreetingSection({ onNext }: { onNext: () => void }) {
  return (
    <section className="relative flex h-full shrink-0 snap-start flex-col items-center justify-center px-6 pt-[env(safe-area-inset-top)] text-center">
      <div className="flex flex-col items-center gap-3 pop-in">
        <Image
          src="/icons/icon.svg"
          alt=""
          width={84}
          height={84}
          className="rounded-3xl"
          priority
        />
        <h1 className="font-display text-[2.6rem] leading-none brand-wordmark">
          {APP_NAME}
        </h1>
      </div>

      <h2 className="mt-8 font-display text-[1.3rem] leading-relaxed text-soft-black pop-in">
        부동산 거래 없이도 당당한 단지 구경.
        <br />
        <span className="brand-underline text-primary">
          내가 살고 싶은 그 동네 지금 보러 가세요!
        </span>
      </h2>

      <div className="absolute inset-x-0 bottom-4 flex flex-col items-center gap-3">
        <button
          type="button"
          onClick={onNext}
          className="animate-bounce p-2 text-primary/70"
          aria-label="아래로 내려 투어 보기"
        >
          <svg viewBox="0 0 24 24" className="h-7 w-7" aria-hidden>
            <path
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              d="m6 9 6 6 6-6"
            />
          </svg>
        </button>
        <AddToHomeButton />
      </div>
    </section>
  );
}
