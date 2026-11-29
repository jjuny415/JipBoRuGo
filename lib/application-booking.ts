// Page: Layout-5 / Layout-7.3 — 미래주민 신청 단위 관리

import { normalizeHostWording } from "@/lib/constants";
import { BLANK_PROFILE } from "@/types/application";
import type { AppliedBooking } from "@/types/schedule";

/** 신청 문서 ID — 같은 일정에 한 사람당 한 건 (보안 규칙도 이 형식을 강제) */
export function bookingIdFor(scheduleId: string, applicantId: string) {
  return `${scheduleId}_${applicantId}`;
}

export function displayProfileField(value: string | undefined) {
  const trimmed = value?.trim();
  if (!trimmed || trimmed === "-") return "-";
  return trimmed;
}

/** localStorage·Firestore legacy → AppliedBooking v1 */
export function normalizeAppliedBooking(
  raw: Partial<AppliedBooking>,
  index = 0,
): AppliedBooking {
  return {
    version: 1,
    id: raw.id ?? bookingIdFor(raw.scheduleId ?? "", raw.applicantId ?? ""),
    applicantId: raw.applicantId ?? `legacy-applicant-${index}`,
    hostId: raw.hostId ?? "",
    scheduleId: raw.scheduleId ?? "",
    propertyId: raw.propertyId ?? "",
    apartmentName: raw.apartmentName ?? "",
    dateLabel: raw.dateLabel ?? "",
    timeRange: raw.timeRange ?? "",
    tourMateLabel: normalizeHostWording(raw.tourMateLabel ?? ""),
    participantName: raw.participantName ?? "OOO",
    participantPhone: raw.participantPhone ?? "-",
    participantProfile: {
      ...BLANK_PROFILE,
      ...raw.participantProfile,
    },
    status: "applied",
    appliedAt: raw.appliedAt ?? new Date(0).toISOString(),
    teamId: raw.teamId ?? `team-${index % 4}`,
    listingType: raw.listingType ?? "동네 투어",
    listingPrice: raw.listingPrice ?? "체험",
    agencyLabel: normalizeHostWording(raw.agencyLabel ?? "-"),
    unitSummary: raw.unitSummary ?? "-",
    listingNote: raw.listingNote ?? "-",
  };
}
