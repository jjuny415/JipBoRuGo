export const APP_NAME = "집보러 GO";

export const STORAGE_KEYS = {
  properties: "zipborugo:properties",
  hostMode: "zipborugo:host-mode",
  appMode: "zipborugo:app-mode",
  userInfo: "userInfo",
  authUser: "zipborugo:auth-user",
  /** 사용자 ID(provider:uid)별 데이터 — `zipborugo:user-store:{userKey}` */
  userStorePrefix: "zipborugo:user-store:",
  profile: "zipborugo:profile",
  schedules: "zipborugo:schedules",
  bookings: "zipborugo:bookings",
  selectedSchedule: "zipborugo:selected-schedule",
  registeredProperties: "zipborugo:registered-properties",
  hostGuideTemplates: "zipborugo:host-guide-templates",
  hostRegistrationDraft: "zipborugo:host-registration-draft",
  activePropertyId: "zipborugo:active-property-id",
  profilePhoto: "zipborugo:profile-photo",
  householdSurveyCompleted: "zipborugo:household-survey-completed",
  applicationSurveyCompleted: "zipborugo:application-survey-completed",
  guestHiddenProperties: "zipborugo:guest-hidden-properties",
  apartmentCoverMap: "zipborugo:apartment-cover-map",
  apartmentGalleryMap: "zipborugo:apartment-gallery-map",
} as const;

/** 핵심 4기능: 구경 → 코스 열기 → 지원 → 투어 */
export const ROUTES = {
  home: "/",
  login: "/login",
  kakaoCallback: "/auth/kakao/callback",
  naverCallback: "/auth/naver/callback",
  detail: "/detail",
  apply: "/apply",
  applyPayment: "/apply/payment",
  mypage: "/mypage",
  /** 투어 일정 디테일 — 개설·신청이 한 계정에서 공존 */
  tourScheduleDetail: "/mypage/tour",
  /** @deprecated → tourScheduleDetail */
  bookingDetail: "/mypage/booking",
  hostAdd: "/host/add",
  hostAddTime: "/host/add/time",
  hostDetail: "/host/detail",
  /** @deprecated → tourScheduleDetail */
  hostScheduleConfirm: "/host/schedule/confirm",
  legalTerms: "/legal/terms",
  legalPrivacy: "/legal/privacy",
} as const;

export const DEFAULT_HOST_NAME = "동네 선배";

/** 예전 호칭(동네가이드)으로 저장된 문구를 현재 호칭으로 바꿔 읽는다 */
export function normalizeHostWording(text: string): string {
  return text.replace(/동네\s?가이드/g, DEFAULT_HOST_NAME);
}

export const SCHEDULE_CAPACITY = 5;

export const DEFAULT_PARTICIPANT_NAME = "OOO";
export const DEFAULT_PHONE = "000-0000-0000";
/** Layout-5.2 투어 참가비 (정가) */
export const TOUR_FEE_AMOUNT = 7900;
/** Layout-5.2 예약금 (No Show 환급) */
export const TOUR_DEPOSIT_AMOUNT = 10000;
/** Layout-5.2 OPEN EVENT 할인 */
export const TOUR_OPEN_EVENT_DISCOUNT = 7900;
export const TOUR_PAYMENT_AMOUNT = TOUR_DEPOSIT_AMOUNT;
export const APPLICATION_SUCCESS_MESSAGE =
  "🎟 티켓 발급 완료! 마이페이지에서 투어 일정을 확인해 보세요.";
