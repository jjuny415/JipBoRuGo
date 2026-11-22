// Page: Layout-5 / Layout-7.3 — 미래주민 신청 단위 관리

import { normalizeHostWording } from "@/lib/constants";
import { BLANK_PROFILE } from "@/types/application";
import type { AppliedBooking } from "@/types/schedule";

/** 신청 건별 고유 ID */
export function createApplicationId() {
  return `app-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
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
    id: raw.id ?? createApplicationId(),
    applicantId: raw.applicantId ?? `legacy-applicant-${index}`,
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
