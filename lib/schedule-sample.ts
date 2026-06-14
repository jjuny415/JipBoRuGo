// Page: Layout-4 (APT Detail) — 더미 일정 데이터

import type { TourSchedule } from "@/types/schedule";
import { SAMPLE_APARTMENT } from "@/lib/apartment-sample";
import { SCHEDULE_CAPACITY } from "@/lib/constants";

export const INITIAL_SCHEDULES: TourSchedule[] = [
  {
    id: "schedule-20260530-1130",
    apartmentId: SAMPLE_APARTMENT.id,
    dateLabel: "2026-05-30 토요일",
    timeRange: "11:30 AM ~ 12:30 PM",
    tourMateLabel: "공인중개사 다온 실거주자",
    capacity: SCHEDULE_CAPACITY,
    enrolledCount: 0,
    listingType: "매매",
    listingPrice: "23억",
    agencyLabel: "다온부동산",
    unitSummary: "302동 14층/20층",
    listingNote: "깔끔한 집, 급매, 단지소개",
  },
  {
    id: "schedule-20260530-1230",
    apartmentId: SAMPLE_APARTMENT.id,
    dateLabel: "2026-05-30 토요일",
    timeRange: "12:30 PM ~ 1:30 PM",
    tourMateLabel: "공인중개사 다온 실거주자",
    capacity: SCHEDULE_CAPACITY,
    enrolledCount: 0,
    listingType: "매매",
    listingPrice: "23억",
    agencyLabel: "다온부동산",
    unitSummary: "302동 14층/20층",
    listingNote: "깔끔한 집, 급매, 단지소개",
  },
];
