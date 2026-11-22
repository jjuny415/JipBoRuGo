"use client";

// Page: Layout-4 (Component 2 — 투어 일정 카드, 잔여자리 배지 없음)

import { useApplication } from "@/components/providers/ApplicationProvider";
import { AppLink } from "@/components/ui/AppLink";
import { ROUTES } from "@/lib/constants";
import { popButton } from "@/lib/pop-ui";
import type { TourSchedule } from "@/types/schedule";

interface TourScheduleCardProps {
  schedule: TourSchedule;
  propertyId: string;
  index?: number;
}

export function TourScheduleCard({
  schedule,
  propertyId,
  index = 0,
}: TourScheduleCardProps) {
  const { selectSchedule, appliedBookings } = useApplication();

  const isFull = schedule.enrolledCount >= schedule.capacity;
  const alreadyApplied = appliedBookings.some(
    (b) => b.scheduleId === schedule.id,
  );

  const applyHref = ROUTES.applyPayment;

  return (
    <div
      className={`flex items-stretch gap-3 rounded-[1.25rem] p-4 ${
        index % 2 === 0 ? "bg-white" : "bg-sky-soft/50"
      }`}
    >
      <div className="min-w-0 flex-1 space-y-1 text-[12px] leading-snug">
        {schedule.listingNote ? (
          <p className="text-[15px] font-bold leading-snug text-soft-black">
            {schedule.listingNote}
          </p>
        ) : null}
        <p className="font-semibold text-soft-black">{schedule.dateLabel}</p>
        <p className="font-medium text-muted">{schedule.timeRange}</p>
        <p className="font-semibold text-primary">{schedule.unitSummary}</p>
      </div>

      <div className="flex w-[80px] shrink-0 items-center justify-center">
        {isFull ? (
          <span className="flex min-h-[56px] w-full flex-col items-center justify-center rounded-full bg-muted/20 px-1 py-2 text-center text-[10px] font-bold text-muted">
            FULL
            <br />
            {schedule.capacity}명
          </span>
        ) : alreadyApplied ? (
          <span className="flex min-h-[56px] w-full flex-col items-center justify-center rounded-full bg-accent px-1 py-2 text-center text-[10px] font-bold text-accent-ink">
            신청됨
          </span>
        ) : (
          <AppLink
            href={applyHref}
            onClick={() => {
              if (isFull || alreadyApplied) return;
              selectSchedule(schedule.id, propertyId);
            }}
            className={`flex min-h-[56px] w-full flex-col items-center justify-center px-1 py-2 text-center text-[11px] font-bold leading-tight ${popButton}`}
          >
            GO
            <br />
            {schedule.enrolledCount}/{schedule.capacity}
          </AppLink>
        )}
      </div>
    </div>
  );
}
