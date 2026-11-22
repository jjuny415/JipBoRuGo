"use client";

// Page: Layout-4 — 단지 3줄 소개

import { buildPortalOnlyHighlights } from "@/lib/experience-card";
import { popCard, popSectionTitle, popSticker } from "@/lib/pop-ui";
import type { RegisteredProperty } from "@/types/host-property";

interface TourExperienceHeroProps {
  property: RegisteredProperty;
}

export function TourExperienceHero({ property }: TourExperienceHeroProps) {
  const portalOnly = buildPortalOnlyHighlights(property.tourComponents ?? []);

  return (
    <section className="mb-5">
      <div className={`${popCard} p-4`}>
        <h3 className={popSectionTitle}>단지 3줄 소개</h3>
        <ul className="mt-3 space-y-2">
          {portalOnly.map((line, i) => (
            <li
              key={line}
              className="flex items-start gap-2 text-sm font-semibold text-soft-black"
            >
              <span className={popSticker}>{i + 1}</span>
              <span className="pt-0.5">{line}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
