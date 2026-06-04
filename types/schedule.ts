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
}

/** 게스트 신청(결제 완료) — 호스트 Layout-7.3에서 프로필 조회 */
export interface AppliedBooking {
  id: string;
  scheduleId: string;
  propertyId: string;
  apartmentName: string;
  dateLabel: string;
  timeRange: string;
  tourMateLabel: string;
  participantName: string;
  participantProfile: ParticipantProfile;
  status: "applied";
  appliedAt: string;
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
