"use client";

// Page: Layout-3.2 — 첫 화면 동네 투어 피드 (세로: 다른 단지 / 가로: 같은 단지 사진)

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { PhotoSwiper } from "@/components/ui/PhotoSwiper";
import { useApartmentCoverMap } from "@/hooks/useApartmentCoverMap";
import { useApartmentGalleryMap } from "@/hooks/useApartmentGalleryMap";
import { ROUTES } from "@/lib/constants";
import {
  getTourHighlights,
  HIGHLIGHT_ICONS,
} from "@/lib/experience-card";
import { resolveTourImageSources } from "@/lib/tour-image";
import { groupPropertiesByComplex } from "@/lib/tour-card";
import { toPath } from "@/lib/paths";
import { popButton, popCard, popSticker } from "@/lib/pop-ui";
import type {
  ApartmentCoverMap,
  ApartmentGalleryMap,
} from "@/types/apartment-photo";
import type { RegisteredProperty } from "@/types/host-property";

/** 카드용 짧은 호기심 태그 (스펙 나열 금지) */
const PUNCHY_TAGS: Record<string, string> = {
  커뮤니티센터: "커뮤니티 대박",
  헬스장: "헬스장?!",
  키즈카페: "키즈존",
  "학군 중·고등학교": "학군 핫플",
  "단지 내부": "단지 속살",
  "교통(지하철/버스)": "역세권 체감",
  "학군 초등학교": "초등학교",
  "거주자 인터뷰": "실거주 토크",
};

function GuestTourFeedCard({
  property,
  coverMap,
  galleryMap,
  priority,
}: {
  property: RegisteredProperty;
  coverMap: ApartmentCoverMap;
  galleryMap: ApartmentGalleryMap;
  priority: boolean;
}) {
  const router = useRouter();
  const imageSources = resolveTourImageSources(
    property,
    coverMap,
    property.kaptCode ? galleryMap[property.kaptCode] : [],
  );
  const highlightTags = getTourHighlights(property.tourComponents ?? [], 3).map(
    (name) => PUNCHY_TAGS[name] ?? name,
  );

  return (
    <article className={`${popCard} flex h-full flex-col overflow-hidden p-0`}>
      <div className="relative min-h-0 w-full flex-1 bg-sky-soft">
        <PhotoSwiper
          sources={imageSources}
          alt={`${property.name} 동네 분위기`}
          sizes="(max-width: 640px) 100vw, 512px"
          priority={priority}
        />
      </div>

      <div className="shrink-0 space-y-3.5 p-5">
        <h3 className="font-display text-[1.45rem] leading-snug text-soft-black">
          {property.name}
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {property.district ? (
            <span className={popSticker}>{property.district}</span>
          ) : null}
          {highlightTags.map((tag) => {
            const iconEntry = Object.entries(HIGHLIGHT_ICONS).find(
              ([key]) => PUNCHY_TAGS[key] === tag || key === tag,
            );
            const icon = iconEntry?.[1] ?? "✦";
            return (
              <span key={tag} className={popSticker}>
                {icon} {tag}
              </span>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() =>
            router.push(toPath(ROUTES.detail, { id: property.id }))
          }
          className={`w-full py-3.5 text-[15px] ${popButton}`}
        >
          구경갈 수 있는 투어가 있어요!
        </button>
      </div>
    </article>
  );
}

interface GuestTourFeedProps {
  properties: RegisteredProperty[];
}

export function GuestTourFeed({ properties: tours }: GuestTourFeedProps) {
  const coverMap = useApartmentCoverMap();
  const galleryMap = useApartmentGalleryMap();
  const properties = useMemo(
    () =>
      groupPropertiesByComplex(tours.filter((t) => t.name.trim())).map(
        (group) => group.representative,
      ),
    [tours],
  );

  // 카드 높이 = 스크롤러 높이 − PEEK → 다음 단지 사진 윗부분이 힌트로 보이고,
  // snap-always로 한 번 스와이프에 한 칸씩만 넘어간다.
  // 마지막 카드도 상단 정렬되도록 끝 여백(PEEK − gap)을 둔다.
  return (
    <section
      className="flex min-h-0 flex-1 flex-col"
      aria-label="Layout-3.2 동네 투어 피드"
    >
      <ul className="-mr-2 flex h-full snap-y snap-mandatory flex-col gap-4 overflow-y-auto overscroll-contain pr-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {properties.map((property, index) => (
          <li
            key={property.id}
            className={`shrink-0 snap-start snap-always pb-1.5 ${
              properties.length > 1 ? "h-[calc(100%-4.5rem)]" : "h-full"
            }`}
          >
            <GuestTourFeedCard
              property={property}
              coverMap={coverMap}
              galleryMap={galleryMap}
              priority={index === 0}
            />
          </li>
        ))}
        {properties.length > 1 ? (
          <li
            aria-hidden
            className="flex h-14 shrink-0 items-start justify-center text-xs font-bold text-gray-400"
          >
            마지막 단지예요 ✦
          </li>
        ) : null}
      </ul>
    </section>
  );
}
