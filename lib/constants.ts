export const APP_NAME = "집보러 GO";

export const STORAGE_KEYS = {
  properties: "zipborugo:properties",
  hostMode: "zipborugo:host-mode",
  profile: "zipborugo:profile",
  schedules: "zipborugo:schedules",
  bookings: "zipborugo:bookings",
  selectedSchedule: "zipborugo:selected-schedule",
  registeredProperties: "zipborugo:registered-properties",
  hostGuideTemplates: "zipborugo:host-guide-templates",
  hostRegistrationDraft: "zipborugo:host-registration-draft",
  activePropertyId: "zipborugo:active-property-id",
  reviews: "zipborugo:reviews",
  bestReviewIds: "zipborugo:best-review-ids",
  profilePhoto: "zipborugo:profile-photo",
} as const;

export const ROUTES = {
  home: "/",
  detail: "/detail",
  apply: "/apply",
  applyTerms: "/apply/terms",
  mypage: "/mypage",
  reviewWrite: "/mypage/review/write",
  reviewList: "/mypage/review",
  hostRegister: "/host/register",
  hostAdd: "/host/add",
  hostAddTime: "/host/add/time",
  hostAddDetail: "/host/add/detail",
  hostDetail: "/host/detail",
  hostScheduleConfirm: "/host/schedule/confirm",
} as const;

export const DEFAULT_HOST_NAME = "호스트";

export const SCHEDULE_CAPACITY = 5;

export const DEFAULT_PARTICIPANT_NAME = "OOO";
export const DEFAULT_PHONE = "000-0000-0000";
export const TOUR_PAYMENT_AMOUNT = 2900;
export const APPLICATION_SUCCESS_MESSAGE = "신청이 완료되었습니다.";
