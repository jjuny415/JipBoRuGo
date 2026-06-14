"use client";

// Page: Layout-7.2 (Component 2 — 호스트 임장 카드)

import { AppLink } from "@/components/ui/AppLink";
import { buildListingMeta } from "@/lib/host-utils";
import type { HostPropertySchedule, RegisteredProperty } from "@/types/host-property";

interface HostImjangScheduleCardProps {
  property: RegisteredProperty;
  schedule: HostPropertySchedule;
  confirmHref: string;
}

export function HostImjangScheduleCard({
  property,
  schedule,
  confirmHref,
}: HostImjangScheduleCardProps) {
  const listing = buildListingMeta(property);

  return (
    <div className="flex items-stretch gap-2 border-b border-gray-100 p-3 last:border-b-0">
      <div className="flex w-14 shrink-0 flex-col items-center justify-center rounded-md bg-primary px-1 py-2 text-center text-[10px] font-extrabold leading-tight text-white">
        <span>{listing.listingType}</span>
        <span>{listing.listingPrice}</span>
      </div>

      <div className="min-w-0 flex-1 space-y-1 text-[11px] leading-snug text-gray-800">
        <p className="font-bold text-gray-900">{schedule.dateLabel}</p>
        <p>{schedule.timeRange}</p>
        <p className="font-semibold">
          {listing.agencyLabel} | {listing.unitSummary}
        </p>
        <p className="text-gray-500">&ldquo;{listing.listingNote}&rdquo;</p>
      </div>

      <div className="flex w-[88px] shrink-0 items-center justify-center">
        <AppLink
          href={confirmHref}
          className="flex min-h-[56px] w-full flex-col items-center justify-center rounded-lg bg-primary px-1 py-2 text-center text-[10px] font-bold leading-tight text-white shadow-sm active:scale-[0.98]"
        >
          신청자 확인
          <br />({schedule.enrolledCount}/{schedule.capacity}명)
        </AppLink>
      </div>
    </div>
  );
}
