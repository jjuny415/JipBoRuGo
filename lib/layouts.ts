// Layout Registry — 집보러GO 레이아웃 단일 소스 (신규/변경 시 .cursor/rules/zipborugo-layouts.mdc도 갱신)

export type LayoutId =
  | "1"
  | "2"
  | "3"
  | "3.1"
  | "3.2"
  | "3.3"
  | "4"
  | "4.1"
  | "5"
  | "5.1"
  | "5.2"
  | "6"
  | "6.2"
  | "6.2.1"
  | "6.3"
  | "7.1"
  | "7.1.1"
  | "7.1.2"
  | "7.2"
  | "7.3"
  | "7.4"
  | "8"
  | "9"
  | "9.1"
  | "9.2"
  | "9.3"
  | "9.4"
  | "9.5";

export interface LayoutEntry {
  id: LayoutId;
  label: string;
  route: string;
  component: string;
}

/** 구현 완료 레이아웃 목록 — Cursor rule과 동기화 유지 */
export const LAYOUT_REGISTRY: readonly LayoutEntry[] = [
  { id: "1", label: "Onboarding 정보 입력", route: "/", component: "OnboardingForm" },
  { id: "2", label: "로그인 (간편 로그인)", route: "/login", component: "LoginPage" },
  { id: "3", label: "메인 (미래주민)", route: "/", component: "MainPage" },
  { id: "3.1", label: "메인 빈 리스트", route: "/", component: "PropertyList" },
  { id: "3.2", label: "메인 단지 카드", route: "/", component: "PropertyCard" },
  { id: "3.3", label: "세대 구성 팝업", route: "/", component: "HouseholdSurveyModal" },
  { id: "4", label: "Guest-Imjang List", route: "/detail", component: "DetailPage" },
  {
    id: "4.1",
    label: "Dashboard Schedule",
    route: "/mypage?view=schedule",
    component: "ScheduleDashboardSection",
  },
  { id: "5", label: "Application", route: "/apply", component: "ApplicationPage" },
  { id: "5.1", label: "Terms of Agreement", route: "/apply/terms", component: "TermsPage" },
  { id: "5.2", label: "Payment", route: "/apply/payment", component: "PaymentPage" },
  {
    id: "6",
    label: "Guest-Profile",
    route: "/mypage?view=profile",
    component: "GuestProfileSection",
  },
  { id: "6.2", label: "Review 작성", route: "/mypage/review/write", component: "ReviewWritePage" },
  { id: "6.2.1", label: "Review List", route: "/mypage/review", component: "ReviewListPage" },
  { id: "6.3", label: "Mode Change", route: "/", component: "ModeDropdown" },
  { id: "7.1", label: "Host Main", route: "/", component: "HostMainList" },
  { id: "7.1.1", label: "Host List Adding", route: "/host/add", component: "HostAddPage" },
  { id: "7.1.2", label: "Host Time Set", route: "/host/add/time", component: "HostAddTimePage" },
  { id: "7.2", label: "Host Card Detail (7.1-2)", route: "/host/detail", component: "HostScheduleDetailPage" },
  {
    id: "7.3",
    label: "Host Schedule Confirm",
    route: "/host/schedule/confirm",
    component: "HostScheduleConfirmPage",
  },
  {
    id: "7.4",
    label: "Host Dashboard Schedule",
    route: "/mypage?view=schedule",
    component: "HostScheduleDashboardSection",
  },
  {
    id: "8",
    label: "Host-Profile",
    route: "/mypage?view=profile",
    component: "HostProfileSection",
  },
  { id: "9", label: "Owner Main (빈 리스트)", route: "/", component: "OwnerMainList" },
  { id: "9.1", label: "Owner Main CTA", route: "/", component: "OwnerMainList" },
  { id: "9.2", label: "Owner Approval", route: "/", component: "OwnerMainList" },
  {
    id: "9.3",
    label: "Owner Dashboard Schedule",
    route: "/mypage?view=schedule",
    component: "OwnerScheduleDashboardSection",
  },
  {
    id: "9.4",
    label: "Owner-Profile",
    route: "/mypage?view=profile",
    component: "OwnerProfileSection",
  },
  {
    id: "9.5",
    label: "Owner Property Report",
    route: "/mypage?view=profile",
    component: "OwnerPropertyReportSection",
  },
] as const;
