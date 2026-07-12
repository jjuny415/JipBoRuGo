"use client";

// Page: Layout-7.2 (Host — Card Detail) — Section 1 미디어 캐러셀

import Image from "next/image";

interface HostPropertyMediaCarouselProps {
  imageUrl: string;
  photoUrl?: string;
  alt: string;
}

export function HostPropertyMediaCarousel({
  imageUrl,
  photoUrl,
  alt,
}: HostPropertyMediaCarouselProps) {
  const slides = Array.from(
    new Set([photoUrl, imageUrl].filter((url): url is string => Boolean(url))),
  );
  const sources = slides.length > 0 ? slides : [imageUrl];

  return (
    <section className="mb-5" data-section="1" aria-label="Section 1 — 단지 사진">
      <div className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-5 px-5 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {sources.map((src, index) => (
          <div
            key={`${src}-${index}`}
            className="relative h-44 w-[82%] shrink-0 snap-center overflow-hidden rounded-xl bg-sky-50"
          >
            <Image
              src={src}
              alt={index === 0 ? alt : `${alt} ${index + 1}`}
              fill
              className="object-cover"
              sizes="82vw"
              priority={index === 0}
            />
          </div>
        ))}
      </div>
    </section>
  );
}
