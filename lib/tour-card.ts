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

function normalizeComplexName(name: string): string {
  return name
    .replace(/\(.*?\)/g, "")
    .replace(/\s+/g, "")
    .replace(/아파트$/, "")
    .toLowerCase();
}

export interface ComplexGroup {
  key: string;
  /** 첫 화면 카드에 쓰는 대표 투어 — 사진 있는 투어, 그다음 신청 가능한 투어 우선 */
  representative: RegisteredProperty;
  tours: RegisteredProperty[];
}

function hasOpenSchedule(property: RegisteredProperty): boolean {
  return property.schedules.some(
    (s) => s.status === "pending" && s.enrolledCount < s.capacity,
  );
}

function hasPhoto(property: RegisteredProperty): boolean {
  return Boolean(
    property.kaptCode?.trim() ||
      property.photoUrl?.trim() ||
      property.imageUrl?.trim(),
  );
}

function pickRepresentative(tours: RegisteredProperty[]): RegisteredProperty {
  const score = (p: RegisteredProperty) =>
    (hasPhoto(p) ? 2 : 0) + (hasOpenSchedule(p) ? 1 : 0);
  return tours.reduce((best, p) => (score(p) > score(best) ? p : best));
}

/**
 * 첫 화면은 단지당 카드 한 장 — 단지 코드가 같으면 같은 단지.
 * 단지 코드 없이 예전에 만든 투어는 같은 이름의 단지에 합친다.
 */
export function groupPropertiesByComplex(
  properties: RegisteredProperty[],
): ComplexGroup[] {
  const groups = new Map<string, { first: number; tours: RegisteredProperty[] }>();
  const keyByName = new Map<string, string>();

  const add = (key: string, property: RegisteredProperty, index: number) => {
    const group = groups.get(key);
    if (group) {
      group.tours.push(property);
      group.first = Math.min(group.first, index);
    } else {
      groups.set(key, { first: index, tours: [property] });
    }
  };

  properties.forEach((property, index) => {
    const code = property.kaptCode?.trim();
    if (!code) return;
    const key = `kapt:${code}`;
    add(key, property, index);
    const name = normalizeComplexName(property.name);
    if (!keyByName.has(name)) keyByName.set(name, key);
  });

  properties.forEach((property, index) => {
    if (property.kaptCode?.trim()) return;
    const name = normalizeComplexName(property.name);
    add(keyByName.get(name) ?? `name:${name}`, property, index);
  });

  return [...groups.entries()]
    .sort(([, a], [, b]) => a.first - b.first)
    .map(([key, { tours }]) => ({
      key,
      representative: pickRepresentative(tours),
      tours,
    }));
}

/** 이 투어와 같은 단지로 묶이는 투어 id 목록 (상세 화면 일정용) */
export function getSameComplexTourIds(
  properties: RegisteredProperty[],
  propertyId: string,
): string[] {
  const group = groupPropertiesByComplex(properties).find((g) =>
    g.tours.some((t) => t.id === propertyId),
  );
  return group ? group.tours.map((t) => t.id) : [propertyId];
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
