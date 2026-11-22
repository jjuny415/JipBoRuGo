"use client";

// Page: Layout-3.2 / Layout-4 — 단지 사진 스와이프 (흰 점 + n/N 표시)

import { useRef, useState } from "react";
import { TourImage } from "@/components/ui/TourImage";

interface PhotoSwiperProps {
  sources: string[];
  alt: string;
  sizes: string;
  priority?: boolean;
}

/** 부모 요소를 꽉 채운다 — 부모에 relative + 크기 지정 필요 */
export function PhotoSwiper({
  sources,
  alt,
  sizes,
  priority = false,
}: PhotoSwiperProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const hasMultiple = sources.length > 1;
  const safeIndex = Math.min(activeIndex, Math.max(sources.length - 1, 0));

  const handleScroll = () => {
    const el = scrollerRef.current;
    if (!el || el.clientWidth === 0) return;
    setActiveIndex(Math.round(el.scrollLeft / el.clientWidth));
  };

  const scrollToIndex = (index: number) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollTo({ left: index * el.clientWidth, behavior: "smooth" });
  };

  return (
    <div className="absolute inset-0">
      <div
        ref={scrollerRef}
        onScroll={handleScroll}
        className="flex h-full snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {sources.map((src, index) => (
          <div
            key={`${src}-${index}`}
            className="relative h-full w-full shrink-0 snap-center"
          >
            <TourImage
              src={src}
              alt={index === 0 ? alt : `${alt} ${index + 1}`}
              className="object-cover"
              sizes={sizes}
              priority={priority && index === 0}
            />
          </div>
        ))}
      </div>

      {hasMultiple ? (
        <>
          <span
            className="pointer-events-none absolute right-3 top-3 z-10 rounded-full bg-black/55 px-2.5 py-0.5 text-[11px] font-bold tabular-nums text-white"
            aria-live="polite"
          >
            {safeIndex + 1}/{sources.length}
          </span>
          <div
            className="absolute inset-x-0 bottom-3 z-10 flex items-center justify-center gap-1.5"
            role="tablist"
            aria-label="사진 넘기기"
          >
            {sources.map((src, i) => (
              <button
                key={`${src}-dot-${i}`}
                type="button"
                role="tab"
                aria-selected={i === safeIndex}
                aria-label={`사진 ${i + 1}`}
                onClick={() => scrollToIndex(i)}
                className={[
                  "h-2 rounded-full shadow-[0_0_3px_rgba(0,0,0,0.5)] transition-all",
                  i === safeIndex ? "w-4 bg-white" : "w-2 bg-white/55",
                ].join(" ")}
              />
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}
