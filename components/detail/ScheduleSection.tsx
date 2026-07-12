"use client";

// Page: Layout-4 (Guest-Imjang List)

import { useApplication } from "@/components/providers/ApplicationProvider";
import { ImjangScheduleCard } from "@/components/detail/ImjangScheduleCard";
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

  if (!isHydrated) {
    return <div className="h-32" aria-hidden />;
  }

  return (
    <section>
      <h3 className="mb-3 text-base font-extrabold text-primary">
        신청가능한 임장 일정 {schedules.length}건
      </h3>

      {schedules.length === 0 ? (
        <p className="rounded-xl border border-dashed border-sky-200 py-8 text-center text-sm text-gray-500">
          동네가이드가 등록하기 전에는 신청 가능 임장 0건으로 표시됩니다.
        </p>
      ) : (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <ul>
            {schedules.map((schedule) => (
              <li key={schedule.id}>
                <ImjangScheduleCard
                  schedule={schedule}
                  propertyId={propertyId}
                />
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
