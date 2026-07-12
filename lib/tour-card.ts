// Page: Layout-7.x — 투어 카드 생성자·상태

import type { AuthUser } from "@/types/auth";
import type { HostPropertySchedule, RegisteredProperty } from "@/types/host-property";

/** 투어 카드 라이프사이클 (우선순위: completed > approved > has_applicants > created) */
export type TourCardPhase =
  | "created"
  | "has_applicants"
  | "approved"
  | "completed";

export const TOUR_CARD_PHASE_LABELS: Record<TourCardPhase, string> = {
  created: "생성 완료",
  has_applicants: "신청 접수 중",
  approved: "승인 완료",
  completed: "투어 완료",
};

export function getAuthUserKey(user: AuthUser | null | undefined): string | null {
  if (!user?.uid || !user.provider) return null;
  return `${user.provider}:${user.uid}`;
}

export function isTourCreator(
  property: Pick<RegisteredProperty, "creatorId">,
  user: AuthUser | null | undefined,
): boolean {
  const key = getAuthUserKey(user);
  if (!key || !property.creatorId) return false;
  return property.creatorId === key;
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
  if (schedule.enrolledCount > 0) {
    return "has_applicants";
  }
  return "created";
}

export function canDeleteTourCard(
  property: Pick<RegisteredProperty, "creatorId">,
  schedule: Pick<HostPropertySchedule, "dateLabel" | "enrolledCount" | "status">,
  user: AuthUser | null | undefined,
): boolean {
  if (!isTourCreator(property, user)) return false;
  return resolveTourCardPhase(schedule) === "created";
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
