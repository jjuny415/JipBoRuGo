"use client";

// Page: Layout-4 — 신청 가능한 투어 일정 (같은 단지의 모든 코스)

import { useApplication } from "@/components/providers/ApplicationProvider";
import { TourScheduleCard } from "@/components/detail/TourScheduleCard";
import { registeredToGuestSchedules } from "@/lib/host-utils";
import { popCard, popSectionTitle, popSticker } from "@/lib/pop-ui";

interface ScheduleSectionProps {
  propertyIds: string[];
}

export function ScheduleSection({ propertyIds }: ScheduleSectionProps) {
  const { registeredProperties, isHydrated } = useApplication();

  const targets = registeredProperties.filter((p) => propertyIds.includes(p.id));
  const schedules = registeredToGuestSchedules(targets);

  if (!isHydrated) {
    return <div className="h-32" aria-hidden />;
  }

  return (
    <section className="mb-4">
      <div className="mb-3 flex items-center gap-2">
        <h3 className={popSectionTitle}>🎟 참여 가능한 투어</h3>
        <span className={popSticker}>{schedules.length}건</span>
      </div>

      {schedules.length === 0 ? (
        <p className={`${popCard} py-8 text-center text-sm font-bold text-gray-500`}>
          아직 열린 일정이 없어요.
          <br />
          <span className="text-xs font-medium text-gray-400">
            동네 선배가 일정을 열면 여기에 뜹니다 ✦
          </span>
        </p>
      ) : (
        <ul className={`${popCard} divide-y-[2px] divide-soft-black/10 p-0`}>
          {schedules.map((schedule, index) => (
            <li key={schedule.id}>
              <TourScheduleCard
                schedule={schedule}
                propertyId={schedule.apartmentId}
                index={index}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
