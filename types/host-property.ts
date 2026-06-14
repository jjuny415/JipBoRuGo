// Page: Layout-7.1~7.3 — 호스트 매물·일정 데이터 모델

/** Layout-7.1.3에서 입력하는 5가지 상세 안내 */
export interface HostGuideDetail {
  transportationParking: string;
  meetingPlace: string;
  tourCourseGuide: string;
  precautions: string;
  hostContact: string;
}

export type HostGuideField = keyof HostGuideDetail;

export type HostScheduleStatus =
  | "pending"
  | "host_confirmed"
  | "confirmed"
  | "completed";

export interface HostPropertySchedule {
  id: string;
  dateLabel: string;
  timeRange: string;
  startHour: number;
  startMinute: number;
  endHour: number;
  endMinute: number;
  enrolledCount: number;
  capacity: number;
  status: HostScheduleStatus;
  completedAt?: string;
}

/** 호스트가 등록 완료한 매물 (게스트 Layout-4·마이페이지와 연동) */
export interface RegisteredProperty {
  id: string;
  name: string;
  address: string;
  district: string;
  totalHouseholds: number;
  constructionYearMonth: string;
  buildingAgeYears: number;
  floorAreaRatio: number;
  buildingCoverageRatio: number;
  tourUnit: string;
  isTourUnitPrivate: boolean;
  tourMateLabel: string;
  /** Layout-7.1.1 Section 5 — 한 줄 소개 */
  oneLineIntro: string;
  imageUrl: string;
  photoUrl?: string;
  guideDetail: HostGuideDetail;
  schedules: HostPropertySchedule[];
  createdAt: string;
}

/** 등록 플로우(7.1.1 → 7.1.2 → 7.1.3) 임시 저장 */
export interface HostRegistrationDraft {
  photoUrl?: string;
  searchQuery: string;
  name: string;
  address: string;
  district: string;
  totalHouseholds: number;
  constructionYearMonth: string;
  buildingAgeYears: number;
  floorAreaRatio: number;
  buildingCoverageRatio: number;
  tourUnit: string;
  isTourUnitPrivate: boolean;
  tourMateLabel: string;
  oneLineIntro: string;
  imageUrl: string;
  pendingSchedules: Omit<
    HostPropertySchedule,
    "id" | "enrolledCount" | "status"
  >[];
  guideDetail: HostGuideDetail;
  saveGuideDefaults: Record<HostGuideField, boolean>;
  editingPropertyId?: string;
}

export interface HostGuideTemplates {
  transportationParking: string;
  meetingPlace: string;
  tourCourseGuide: string;
  precautions: string;
  hostContact: string;
}
