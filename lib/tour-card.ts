// Page: Layout-7.x — 투어 카드 생성자·상태

import type { AuthUser } from "@/types/auth";
import type { HostPropertySchedule, RegisteredProperty } from "@/types/host-property";
import {
  getAuthUserKey,
  matchesUserKey,
} from "@/lib/auth-user-key";

export { getAuthUserKey, matchesUserKey as matchesCreatorId };

/** 투어 카드 라이프사이클 (우선순위: completed > approved > recruiting) */
export type TourCardPhase = "has_applicants" | "approved" | "completed";

export const TOUR_CARD_PHASE_LABELS: Record<TourCardPhase, string> = {
  has_applicants: "모집중",
  approved: "승인 완료",
  completed: "투어 완료",
};

/**
 * 신청 인원은 Bookings가 원본 — 게스트는 Firestore 규칙상 호스트의 Properties 문서를
 * 수정할 수 없어 저장된 enrolledCount만으로는 다른 기기에 반영되지 않는다.
 */
export function withBookingCounts(
  properties: RegisteredProperty[],
  bookings: { scheduleId: string }[],
): RegisteredProperty[] {
  if (bookings.length === 0) return properties;

  const counts = new Map<string, number>();
  for (const booking of bookings) {
    counts.set(booking.scheduleId, (counts.get(booking.scheduleId) ?? 0) + 1);
  }

  let changed = false;
  const next = properties.map((property) => {
    let propertyChanged = false;
    const schedules = property.schedules.map((schedule) => {
      const booked = counts.get(schedule.id) ?? 0;
      if (booked <= schedule.enrolledCount) return schedule;
      propertyChanged = true;
      return { ...schedule, enrolledCount: booked };
    });
    if (!propertyChanged) return property;
    changed = true;
    return { ...property, schedules };
  });

  return changed ? next : properties;
}

/** 같은 단지 판별 키 — 단지 코드 우선, 없으면 공백 무시한 단지명 */
export function getComplexKey(
  property: Pick<RegisteredProperty, "kaptCode" | "name">,
): string {
  const code = property.kaptCode?.trim();
  if (code) return `kapt:${code}`;
  return `name:${property.name.replace(/\s+/g, "").toLowerCase()}`;
}

export interface ComplexGroup {
  key: string;
  /** 첫 화면 카드에 쓰는 대표 투어 — 신청 가능한 일정이 있는 투어 우선 */
  representative: RegisteredProperty;
  tours: RegisteredProperty[];
}

function hasOpenSchedule(property: RegisteredProperty): boolean {
  return property.schedules.some(
    (s) => s.status === "pending" && s.enrolledCount < s.capacity,
  );
}

/** 첫 화면은 단지당 카드 한 장 — 등록 순서대로 단지를 묶는다 */
export function groupPropertiesByComplex(
  properties: RegisteredProperty[],
): ComplexGroup[] {
  const groups = new Map<string, RegisteredProperty[]>();
  for (const property of properties) {
    const key = getComplexKey(property);
    const list = groups.get(key);
    if (list) list.push(property);
    else groups.set(key, [property]);
  }

  return [...groups.entries()].map(([key, tours]) => ({
    key,
    representative: tours.find(hasOpenSchedule) ?? tours[0]!,
    tours,
  }));
}

export function isTourCreator(
  property: Pick<RegisteredProperty, "creatorId">,
  user: AuthUser | null | undefined,
): boolean {
  return matchesUserKey(property.creatorId, getAuthUserKey(user));
}

export function parseScheduleDateLabel(dateLabel: string): Date | null {
  const match = dateLabel.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return null;
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

export function isScheduleDatePassed(
  dateLabel: string,
  now: Date = new Date(),
): boolean {
  const scheduleDate = parseScheduleDateLabel(dateLabel);
  if (!scheduleDate) return false;
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return scheduleDate < today;
}

export function resolveTourCardPhase(
  schedule: Pick<
    HostPropertySchedule,
    "dateLabel" | "enrolledCount" | "status"
  >,
  now: Date = new Date(),
): TourCardPhase {
  if (
    schedule.status === "completed" ||
    isScheduleDatePassed(schedule.dateLabel, now)
  ) {
    return "completed";
  }
  if (schedule.status === "host_confirmed" || schedule.status === "confirmed") {
    return "approved";
  }
  /** 신청 0명이어도 모집중으로 통일 */
  return "has_applicants";
}

/** 모집중 + 신청 0명일 때만 삭제 가능 */
export function canDeleteTourCard(
  property: Pick<RegisteredProperty, "creatorId">,
  schedule: Pick<HostPropertySchedule, "dateLabel" | "enrolledCount" | "status">,
  user: AuthUser | null | undefined,
): boolean {
  if (!isTourCreator(property, user)) return false;
  return (
    resolveTourCardPhase(schedule) === "has_applicants" &&
    schedule.enrolledCount === 0
  );
}

export function syncExpiredTourSchedules(
  properties: RegisteredProperty[],
  now: Date = new Date(),
): RegisteredProperty[] {
  let changed = false;

  const next = properties.map((property) => {
    let propertyChanged = false;
    const schedules = property.schedules.map((schedule) => {
      if (schedule.status === "completed") return schedule;
      if (!isScheduleDatePassed(schedule.dateLabel, now)) return schedule;
      propertyChanged = true;
      return {
        ...schedule,
        status: "completed" as const,
        completedAt: schedule.completedAt ?? now.toISOString(),
      };
    });

    if (!propertyChanged) return property;
    changed = true;
    return { ...property, schedules };
  });

  return changed ? next : properties;
}
