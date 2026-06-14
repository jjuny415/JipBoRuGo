"use client";

// Page: Layout-4 (Component 2 — 임장 카드)

import { useApplication } from "@/components/providers/ApplicationProvider";
import { AppLink } from "@/components/ui/AppLink";
import { ROUTES } from "@/lib/constants";
import type { TourSchedule } from "@/types/schedule";

interface ImjangScheduleCardProps {
  schedule: TourSchedule;
  propertyId: string;
}

export function ImjangScheduleCard({
  schedule,
  propertyId,
}: ImjangScheduleCardProps) {
  const { selectSchedule, appliedBookings, applicationSurveyCompleted } =
    useApplication();

  const isFull = schedule.enrolledCount >= schedule.capacity;
  const alreadyApplied = appliedBookings.some(
    (b) => b.scheduleId === schedule.id,
  );

  const applyHref = applicationSurveyCompleted
    ? ROUTES.applyTerms
    : ROUTES.apply;

  return (
    <div className="flex items-stretch gap-2 border-b border-gray-100 p-3 last:border-b-0">
      <div
        className={[
          "flex w-14 shrink-0 flex-col items-center justify-center rounded-md px-1 py-2 text-center text-[10px] font-extrabold leading-tight text-white",
          isFull ? "bg-gray-500" : "bg-primary",
        ].join(" ")}
      >
        <span>{schedule.listingType}</span>
        <span>{schedule.listingPrice}</span>
      </div>

      <div className="min-w-0 flex-1 space-y-1 text-[11px] leading-snug text-gray-800">
        <p className="font-bold text-gray-900">{schedule.dateLabel}</p>
        <p>{schedule.timeRange}</p>
        <p className="font-semibold">
          {schedule.agencyLabel} | {schedule.unitSummary}
        </p>
        <p className="text-gray-500">{schedule.listingNote}</p>
      </div>

      <div className="flex w-[76px] shrink-0 items-center justify-center">
        {isFull ? (
          <span className="flex min-h-[56px] w-full flex-col items-center justify-center rounded-lg bg-gray-500 px-1 py-2 text-center text-[10px] font-bold leading-tight text-white">
            마감
            <br />
            ({schedule.capacity}/{schedule.capacity}명)
          </span>
        ) : alreadyApplied ? (
          <span className="flex min-h-[56px] w-full flex-col items-center justify-center rounded-lg bg-primary px-1 py-2 text-center text-[10px] font-bold leading-tight text-white">
            신청완료
            <br />
            ({schedule.enrolledCount}/{schedule.capacity}명)
          </span>
        ) : (
          <AppLink
            href={applyHref}
            onClick={() => {
              if (isFull || alreadyApplied) return;
              selectSchedule(schedule.id, propertyId);
            }}
            className="flex min-h-[56px] w-full flex-col items-center justify-center rounded-lg bg-primary px-1 py-2 text-center text-[10px] font-bold leading-tight text-white shadow-sm active:scale-[0.98]"
          >
            집보러 GO
            <br />
            ({schedule.enrolledCount}/{schedule.capacity}명)
          </AppLink>
        )}
      </div>
    </div>
  );
}
