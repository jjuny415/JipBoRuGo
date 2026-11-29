// Page: Layout-4 (APT Detail) — 일정 데이터 모델

import type { ParticipantProfile } from "@/types/application";

export interface TourSchedule {
  id: string;
  apartmentId: string;
  dateLabel: string;
  timeRange: string;
  tourMateLabel: string;
  capacity: number;
  enrolledCount: number;
  /** Layout-4 Component 2 — 투어 카드 */
  listingType: string;
  listingPrice: string;
  agencyLabel: string;
  unitSummary: string;
  listingNote: string;
}

/** Layout-4.1 일정 대시보드 상태 */
export type GuestBookingStatus = "pending" | "confirmed" | "completed";

/** 게스트 신청(결제 완료) — 호스트 Layout-7.3에서 프로필 조회 */
export interface AppliedBooking {
  /** 데이터 스키마 버전 — 마이그레이션용 */
  version: 1;
  /** 신청 건별 고유 ID */
  id: string;
  /** 미래주민 계정 ID — `${provider}:${uid}` */
  applicantId: string;
  /** 투어를 연 동네 선배 계정 ID — 신청자 목록 조회·보안 규칙용 */
  hostId: string;
  scheduleId: string;
  propertyId: string;
  apartmentName: string;
  dateLabel: string;
  timeRange: string;
  tourMateLabel: string;
  participantName: string;
  /** 신청 시점 연락처 스냅샷 */
  participantPhone: string;
  /** 신청 시점 프로필 스냅샷 */
  participantProfile: ParticipantProfile;
  status: "applied";
  appliedAt: string;
  /** Layout-7.3 — 팀 단위 색상 그룹 */
  teamId: string;
  listingType: string;
  listingPrice: string;
  agencyLabel: string;
  unitSummary: string;
  listingNote: string;
}

/** Layout-8 완료 일정 리스트 항목 */
export interface CompletedHostSchedule {
  propertyId: string;
  propertyName: string;
  scheduleId: string;
  dateLabel: string;
  timeRange: string;
  tourUnit: string;
  tourMateLabel: string;
  guestCount: number;
  completedAt: string;
}
