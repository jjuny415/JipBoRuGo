// Page: Layout-4 (APT Detail) — 더미 일정 데이터

import type { TourSchedule } from "@/types/schedule";
import { DEFAULT_HOST_NAME, SCHEDULE_CAPACITY } from "@/lib/constants";

export const INITIAL_SCHEDULES: TourSchedule[] = [
  {
    id: "schedule-20260530-1130",
    apartmentId: "sample-apartment",
    dateLabel: "2026-05-30 토요일",
    timeRange: "11:30 AM ~ 12:30 PM",
    tourMateLabel: "실거주 동네 선배",
    capacity: SCHEDULE_CAPACITY,
    enrolledCount: 0,
    listingType: "동네 투어",
    listingPrice: "체험",
    agencyLabel: DEFAULT_HOST_NAME,
    unitSummary: "수영장 · 커뮤니티 · 단지 산책",
    listingNote: "포털 사진으로는 못 보는 동네 라이프!",
  },
  {
    id: "schedule-20260530-1230",
    apartmentId: "sample-apartment",
    dateLabel: "2026-05-30 토요일",
    timeRange: "12:30 PM ~ 1:30 PM",
    tourMateLabel: "실거주 동네 선배",
    capacity: SCHEDULE_CAPACITY,
    enrolledCount: 0,
    listingType: "동네 투어",
    listingPrice: "체험",
    agencyLabel: DEFAULT_HOST_NAME,
    unitSummary: "수영장 · 커뮤니티 · 단지 산책",
    listingNote: "포털 사진으로는 못 보는 동네 라이프!",
  },
];
