// Page: Layout-7.1~7.3 — 호스트 투어·일정 데이터 모델

/** 동네 선배 투어 상세 안내 필드 */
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

/** 호스트가 등록 완료한 투어 (게스트 Layout-4·마이페이지와 연동) */
export interface RegisteredProperty {
  id: string;
  /** 생성자 고유 키 — `${provider}:${uid}` */
  creatorId: string;
  /** 생성자 표시명 */
  creatorName: string;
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
  /** Layout-7.1.1 Section 3 — 투어 플랜 (순서 유지) */
  tourComponents: string[];
  tourMateLabel: string;
  /** Layout-7.1.1 — 투어 제목 (상세 맨 위 표시) */
  oneLineIntro: string;
  /** Layout-7.1.1 — 투어 설명 (제목 아래, 참고·주의 등 자유 입력) */
  tourDescription: string;
  /** Layout-7.1.1 Section 2 — 공공 API 단지코드 */
  kaptCode: string;
  /** Layout-7.1.1 Section 2 — 지하철역명 (공공 API) */
  subwayStation: string;
  /** Layout-7.1.1 Section 2 — 사용승인일 YYYYMMDD (공공 API) */
  useApprovalDate: string;
  imageUrl: string;
  photoUrl?: string;
  guideDetail: HostGuideDetail;
  schedules: HostPropertySchedule[];
  createdAt: string;
  /** 삭제 표시 — 문서를 지우면 다른 기기의 로컬 사본이 다시 올려 되살리므로 표시만 남긴다 */
  deletedAt?: string;
}

/** 등록 플로우(7.1.1 → 7.1.2) 임시 저장 */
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
  /** Layout-7.1.1 — 투어 설명 (제목 아래) */
  tourDescription: string;
  /** Layout-7.1.1 Section 3 — 선택한 투어 구성 컴포넌트 */
  tourComponents: string[];
  kaptCode: string;
  subwayStation: string;
  useApprovalDate: string;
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
