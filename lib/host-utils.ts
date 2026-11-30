// Page: Layout-7.1~7.3 — 호스트 유틸

import type { RegisteredProperty } from "@/types/host-property";
import type { CompletedHostSchedule, TourSchedule } from "@/types/schedule";
import { DEFAULT_HOST_NAME, normalizeHostWording } from "@/lib/constants";
import { DEFAULT_ONE_LINE_INTRO } from "@/lib/host-defaults";

export function toMinutes(hour: number, minute: number) {
  return hour * 60 + minute;
}

/** "2026-05-30 토요일" → { date: "05월 30일", day: "토요일" } */
export function splitScheduleDate(dateLabel: string) {
  const [datePart = "", ...rest] = dateLabel.trim().split(/\s+/);
  const day = rest.join(" ");
  const matched = datePart.match(/(\d{4})-(\d{2})-(\d{2})/);
  const date = matched ? `${matched[2]}월 ${matched[3]}일` : datePart;
  return { date, day };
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

/** "11:30 AM ~ 12:30 PM" → 시작 시각(분) */
export function timeRangeStartMinutes(timeRange: string) {
  const matched = timeRange.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (!matched) return 0;
  const hour = (Number(matched[1]) % 12) + (matched[3].toUpperCase() === "PM" ? 12 : 0);
  return toMinutes(hour, Number(matched[2]));
}

/** 같은 투어·같은 날 일정을 카드 하나로 — 날짜순, 카드 안은 시작 시각순 */
export function groupByTourDay<T extends { dateLabel: string; timeRange: string }>(
  items: T[],
  propertyIdOf: (item: T) => string,
): T[][] {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const key = `${propertyIdOf(item)}|${item.dateLabel}`;
    const group = groups.get(key);
    if (group) group.push(item);
    else groups.set(key, [item]);
  }
  const start = (item: T) => timeRangeStartMinutes(item.timeRange);
  return [...groups.values()]
    .map((group) => group.sort((a, b) => start(a) - start(b)))
    .sort(
      (a, b) =>
        a[0].dateLabel.localeCompare(b[0].dateLabel) || start(a[0]) - start(b[0]),
    );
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
      .map((s) => {
        const listing = buildListingMeta(property);
        return {
          id: s.id,
          apartmentId: property.id,
          dateLabel: s.dateLabel,
          timeRange: s.timeRange,
          tourMateLabel: property.tourMateLabel,
          capacity: s.capacity,
          enrolledCount: s.enrolledCount,
          ...listing,
        };
      }),
  );
}

export function getGuestVisibleProperties(
  properties: RegisteredProperty[],
  hiddenPropertyIds: string[] = [],
) {
  if (hiddenPropertyIds.length === 0) return properties;
  const hidden = new Set(hiddenPropertyIds);
  return properties.filter((property) => !hidden.has(property.id));
}

export function countPendingSchedules(property: RegisteredProperty) {
  return property.schedules.filter((s) => s.status === "pending").length;
}

/** 투어 플랜 스팟을 투어코스 문구로 변환 */
export function formatTourCourse(components: string[]) {
  if (components.length === 0) return "";
  return components.join(" → ");
}

export function getTourCourseDisplay(
  property: Pick<
    RegisteredProperty,
    "tourComponents" | "isTourUnitPrivate" | "tourUnit"
  >,
) {
  const fromPlan = formatTourCourse(property.tourComponents ?? []);
  if (fromPlan) return fromPlan;
  if (property.isTourUnitPrivate) return "비공개";
  return property.tourUnit || "-";
}

export function buildListingMeta(property: RegisteredProperty) {
  const agencyLabel = normalizeHostWording(
    property.tourMateLabel.split("/")[0]?.trim() || DEFAULT_HOST_NAME,
  );
  const unitSummary = getTourCourseDisplay(property);

  return {
    listingType: "동네 투어",
    listingPrice: "체험",
    agencyLabel,
    unitSummary,
    listingNote: property.oneLineIntro || DEFAULT_ONE_LINE_INTRO,
  };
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
        tourUnit: getTourCourseDisplay(property),
        tourMateLabel: property.tourMateLabel,
        guestCount: s.enrolledCount,
        completedAt: s.completedAt ?? "",
      })),
  );
}
