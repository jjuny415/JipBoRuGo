"use client";

// Page: Layout-7.2 (Host — Card Detail) — Section 1 미디어 캐러셀

import { TourImage } from "@/components/ui/TourImage";
import { useApartmentCoverMap } from "@/hooks/useApartmentCoverMap";
import { useApartmentGalleryMap } from "@/hooks/useApartmentGalleryMap";
import { resolveTourImageSources } from "@/lib/tour-image";
import type { RegisteredProperty } from "@/types/host-property";

interface HostPropertyMediaCarouselProps {
  property: Pick<RegisteredProperty, "photoUrl" | "imageUrl" | "kaptCode">;
  alt: string;
}

export function HostPropertyMediaCarousel({
  property,
  alt,
}: HostPropertyMediaCarouselProps) {
  const coverMap = useApartmentCoverMap();
  const galleryMap = useApartmentGalleryMap();
  const sources = resolveTourImageSources(
    property,
    coverMap,
    property.kaptCode ? galleryMap[property.kaptCode] : [],
  );

  return (
    <section className="mb-5" data-section="1" aria-label="Section 1 — 단지 사진">
      <div className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-5 px-5 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {sources.map((src, index) => (
          <div
            key={`${src}-${index}`}
            className="relative h-44 w-[82%] shrink-0 snap-center overflow-hidden rounded-xl bg-sky-50"
          >
            <TourImage
              src={src}
              alt={index === 0 ? alt : `${alt} ${index + 1}`}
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
