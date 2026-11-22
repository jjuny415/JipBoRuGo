"use client";

// Page: Layout-4 — 투어 상세 히어로 (단지 장면)

import { PhotoSwiper } from "@/components/ui/PhotoSwiper";
import { useApartmentCoverMap } from "@/hooks/useApartmentCoverMap";
import { useApartmentGalleryMap } from "@/hooks/useApartmentGalleryMap";
import { buildExperienceSubtitle } from "@/lib/experience-card";
import { resolveTourImageSources } from "@/lib/tour-image";
import { popBadge } from "@/lib/pop-ui";
import type { RegisteredProperty } from "@/types/host-property";

interface ApartmentHeroProps {
  property: RegisteredProperty;
}

export function ApartmentHero({ property }: ApartmentHeroProps) {
  const coverMap = useApartmentCoverMap();
  const galleryMap = useApartmentGalleryMap();

  const subtitle = buildExperienceSubtitle(property);
  const sources = resolveTourImageSources(
    property,
    coverMap,
    property.kaptCode ? galleryMap[property.kaptCode] : [],
  );

  return (
    <section className="pop-in mb-5">
      <h1 className="font-display text-[1.35rem] leading-snug text-soft-black">
        {subtitle}
      </h1>

      <div className="relative mt-3 h-48 w-full overflow-hidden rounded-[1.5rem] bg-sky-soft shadow-[0_10px_28px_rgba(255,90,31,0.12)]">
        <PhotoSwiper
          sources={sources}
          alt={`${property.name} 사진`}
          sizes="(max-width: 512px) 100vw, 512px"
          priority
        />
        <span
          className={`pointer-events-none absolute left-4 top-4 z-10 ${popBadge}`}
        >
          LIVE 투어
        </span>
      </div>
    </section>
  );
}
