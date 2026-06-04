"use client";

// Page: Layout-4 (APT Detail)

import { useApplication } from "@/components/providers/ApplicationProvider";
import { ScheduleRow } from "@/components/detail/ScheduleRow";
import { registeredToGuestSchedules } from "@/lib/host-utils";

interface ScheduleSectionProps {
  propertyId: string;
}

export function ScheduleSection({ propertyId }: ScheduleSectionProps) {
  const { registeredProperties, isHydrated } = useApplication();

  const schedules = registeredToGuestSchedules(
    registeredProperties,
    propertyId,
  );
  const availableCount = schedules.filter(
    (s) => s.enrolledCount < s.capacity,
  ).length;

  if (!isHydrated) {
    return <div className="h-32" aria-hidden />;
  }

  if (schedules.length === 0) {
    return (
      <section>
        <h3 className="mb-3 text-base font-extrabold text-primary">
          신청가능한 임장 일정 0건
        </h3>
        <p className="rounded-xl border border-dashed border-sky-200 py-8 text-center text-sm text-gray-500">
          현재 신청 가능한 일정이 없습니다.
        </p>
      </section>
    );
  }

  return (
    <section>
      <h3 className="mb-3 text-base font-extrabold text-primary">
        신청가능한 임장 일정 {availableCount}건
      </h3>
      <div className="overflow-hidden rounded-xl border border-primary/40">
        <div className="grid grid-cols-[1.1fr_1fr_auto] gap-1 border-b border-primary/30 bg-sky-50/80 px-2 py-2 text-[10px] font-bold text-primary">
          <span>시간</span>
          <span>임장메이트</span>
          <span className="text-center">상세보기/신청</span>
        </div>
        <ul className="divide-y divide-primary/20">
          {schedules.map((schedule) => (
            <li key={schedule.id}>
              <ScheduleRow schedule={schedule} propertyId={propertyId} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
