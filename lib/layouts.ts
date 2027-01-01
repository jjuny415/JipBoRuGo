// Layout Registry — 집보러GO 레이아웃 단일 소스 (신규/변경 시 .cursor/rules/zipborugo-layouts.mdc도 갱신)
// 핵심 4기능: 1)단지 구경 2)거주민 코스 열기 3)지원 4)만나서 투어

export type LayoutId =
  | "1"
  | "2"
  | "3"
  | "3.1"
  | "3.2"
  | "3.3"
  | "4"
  | "4.1"
  | "4.2"
  | "5"
  | "5.2"
  | "6"
  | "6.3"
  | "7.1.1"
  | "7.1.2"
  | "7.2"
  | "7.3"
  | "7.4";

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
  { id: "3", label: "메인 (첫 장 로고·인사말·아이콘 추가 버튼 → 아래로 넘기면 투어 리스트)", route: "/", component: "MainPage" },
  { id: "3.1", label: "메인 빈 리스트", route: "/", component: "PropertyList" },
  { id: "3.2", label: "메인 동네 투어 피드", route: "/", component: "GuestTourFeed" },
  { id: "3.3", label: "홈 화면 아이콘 설치 (로그인 없이)", route: "/install", component: "InstallPage" },
  { id: "4", label: "단지·투어 상세", route: "/detail", component: "DetailPage" },
  {
    id: "4.1",
    label: "일정 — 신청한 투어",
    route: "/mypage?view=schedule",
    component: "ScheduleDashboardSection",
  },
  {
    id: "4.2",
    label: "투어 일정 디테일 (개설·신청 공존)",
    route: "/mypage/tour",
    component: "TourScheduleDetailPage",
  },
  {
    id: "5",
    label: "지원 진입 → 티켓 발급 직행",
    route: "/apply",
    component: "redirect → PaymentPage",
  },
  { id: "5.2", label: "티켓 발급", route: "/apply/payment", component: "PaymentPage" },
  {
    id: "6",
    label: "프로필 (이름·로그아웃)",
    route: "/mypage?view=profile",
    component: "GuestProfileSection",
  },
  { id: "6.3", label: "헤더 글쓰기 (투어 만들기)", route: "/", component: "WriteTourButton" },
  { id: "7.1.1", label: "투어 코스 등록", route: "/host/add", component: "HostAddPage" },
  { id: "7.1.2", label: "투어 시간 설정", route: "/host/add/time", component: "HostAddTimePage" },
  { id: "7.2", label: "내가 연 투어 상세", route: "/host/detail", component: "HostScheduleDetailPage" },
  {
    id: "7.3",
    label: "일정 확정 → 4.2로 통합",
    route: "/host/schedule/confirm",
    component: "redirect → TourScheduleDetailPage",
  },
  {
    id: "7.4",
    label: "일정 — 내가 연 투어",
    route: "/mypage?view=schedule&tab=opened",
    component: "HostScheduleDashboardSection",
  },
] as const;
