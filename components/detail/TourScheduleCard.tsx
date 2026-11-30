"use client";

// Page: Layout-4 (Component 2 — 투어 일정 카드)
// 같은 투어·같은 날은 카드 하나, 시간대만 각각 신청(GO)

import { useApplication } from "@/components/providers/ApplicationProvider";
import { AppLink } from "@/components/ui/AppLink";
import { ROUTES } from "@/lib/constants";
import { popButton } from "@/lib/pop-ui";
import type { TourSchedule } from "@/types/schedule";

interface TourScheduleCardProps {
  /** 같은 투어·같은 날 일정들 (시작 시각순) */
  schedules: TourSchedule[];
  index?: number;
}

function ApplyButton({ schedule }: { schedule: TourSchedule }) {
  const { selectSchedule, appliedBookings } = useApplication();
  const isFull = schedule.enrolledCount >= schedule.capacity;
  const alreadyApplied = appliedBookings.some((b) => b.scheduleId === schedule.id);

  if (isFull) {
    return (
      <span className="flex min-h-[48px] w-[72px] flex-col items-center justify-center rounded-full bg-muted/20 px-1 py-2 text-center text-[10px] font-bold text-muted">
        FULL
        <br />
        {schedule.capacity}명
      </span>
    );
  }

  if (alreadyApplied) {
    return (
      <span className="flex min-h-[48px] w-[72px] flex-col items-center justify-center rounded-full bg-accent px-1 py-2 text-center text-[10px] font-bold text-accent-ink">
        신청됨
      </span>
    );
  }

  return (
    <AppLink
      href={ROUTES.applyPayment}
      onClick={() => selectSchedule(schedule.id)}
      className={`flex min-h-[48px] w-[72px] flex-col items-center justify-center px-1 py-2 text-center text-[11px] font-bold leading-tight ${popButton}`}
    >
      GO
      <br />
      {schedule.enrolledCount}/{schedule.capacity}
    </AppLink>
  );
}

export function TourScheduleCard({ schedules, index = 0 }: TourScheduleCardProps) {
  const head = schedules[0];
  if (!head) return null;

  return (
    <div
      className={`rounded-[1.25rem] p-4 ${
        index % 2 === 0 ? "bg-white" : "bg-sky-soft/50"
      }`}
    >
      <div className="space-y-1 text-[12px] leading-snug">
        {head.listingNote ? (
          <p className="text-[15px] font-bold leading-snug text-soft-black">
            {head.listingNote}
          </p>
        ) : null}
        <p className="font-semibold text-soft-black">{head.dateLabel}</p>
        {head.unitSummary ? (
          <p className="font-semibold text-primary">{head.unitSummary}</p>
        ) : null}
      </div>

      <ul
        className={
          schedules.length > 1
            ? "mt-3 divide-y divide-soft-black/10 border-t border-soft-black/10"
            : "mt-2"
        }
      >
        {schedules.map((schedule) => (
          <li
            key={schedule.id}
            className={`flex items-center gap-3 ${
              schedules.length > 1 ? "py-2.5 first:pt-3 last:pb-0" : ""
            }`}
          >
            <p className="min-w-0 flex-1 text-[13px] font-medium leading-snug text-muted">
              {schedule.timeRange}
            </p>
            <ApplyButton schedule={schedule} />
          </li>
        ))}
      </ul>
    </div>
  );
}
