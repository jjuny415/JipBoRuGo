// Page: Layout-7~7.2 — 호스트 유틸

import type { RegisteredProperty } from "@/types/host-property";
import type { CompletedHostSchedule, TourSchedule } from "@/types/schedule";
import { SCHEDULE_CAPACITY } from "@/lib/constants";

export function toMinutes(hour: number, minute: number) {
  return hour * 60 + minute;
}

export function formatTime12(hour: number, minute: number) {
  const period = hour >= 12 ? "PM" : "AM";
  const h = hour % 12 === 0 ? 12 : hour % 12;
  const m = minute.toString().padStart(2, "0");
  return `${h}:${m} ${period}`;
}

export function formatTimeRange(
  startHour: number,
  startMinute: number,
  endHour: number,
  endMinute: number,
) {
  return `${formatTime12(startHour, startMinute)} ~ ${formatTime12(endHour, endMinute)}`;
}

export function schedulesOverlap(
  a: { startHour: number; startMinute: number; endHour: number; endMinute: number },
  b: { startHour: number; startMinute: number; endHour: number; endMinute: number },
) {
  const aStart = toMinutes(a.startHour, a.startMinute);
  const aEnd = toMinutes(a.endHour, a.endMinute);
  const bStart = toMinutes(b.startHour, b.startMinute);
  const bEnd = toMinutes(b.endHour, b.endMinute);
  return aStart < bEnd && bStart < aEnd;
}

export function registeredToGuestSchedules(
  properties: RegisteredProperty[],
  propertyId?: string,
): TourSchedule[] {
  const targets = propertyId
    ? properties.filter((p) => p.id === propertyId)
    : properties;

  return targets.flatMap((property) =>
    property.schedules
      .filter((s) => s.status === "pending")
      .map((s) => ({
        id: s.id,
        apartmentId: property.id,
        dateLabel: s.dateLabel,
        timeRange: s.timeRange,
        tourMateLabel: property.tourMateLabel,
        capacity: s.capacity,
        enrolledCount: s.enrolledCount,
      })),
  );
}

export function getGuestVisibleProperties(properties: RegisteredProperty[]) {
  return properties.filter((p) =>
    p.schedules.some((s) => s.status === "pending"),
  );
}

export function getCompletedHostSchedules(
  properties: RegisteredProperty[],
): CompletedHostSchedule[] {
  return properties.flatMap((property) =>
    property.schedules
      .filter((s) => s.status === "completed")
      .map((s) => ({
        propertyId: property.id,
        propertyName: property.name,
        scheduleId: s.id,
        dateLabel: s.dateLabel,
        timeRange: s.timeRange,
        tourUnit: property.isTourUnitPrivate ? "비공개" : property.tourUnit,
        tourMateLabel: property.tourMateLabel,
        guestCount: s.enrolledCount,
        completedAt: s.completedAt ?? "",
      })),
  );
}
