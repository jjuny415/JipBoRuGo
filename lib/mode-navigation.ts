// Page: Layout-3~7 — 모드 전환·이탈 확인

import { ROUTES } from "@/lib/constants";
import type { ParticipantProfile } from "@/types/application";
import type { HostRegistrationDraft } from "@/types/host-property";

export const MODE_LEAVE_CONFIRM_MESSAGE =
  "페이지를 나가면 저장되지 않은 정보는 사라집니다. 나가시겠습니까?";

function isBlankProfileValue(value: string) {
  return !value || value === "-";
}

function hasGuestSurveyProgress(profile: ParticipantProfile) {
  return (
    !isBlankProfileValue(profile.purpose) ||
    !isBlankProfileValue(profile.housingType) ||
    !isBlankProfileValue(profile.ageGroup) ||
    !isBlankProfileValue(profile.incomeLevel)
  );
}

function hasHostDraftProgress(draft: HostRegistrationDraft) {
  return (
    Boolean(draft.name.trim()) ||
    Boolean(draft.searchQuery.trim()) ||
    Boolean(draft.tourUnit.trim()) ||
    draft.pendingSchedules.length > 0
  );
}

/** 게스트 신청·약관·리뷰 작성 플로우 */
function isGuestInputPath(pathname: string) {
  return (
    pathname === ROUTES.apply ||
    pathname === ROUTES.applyTerms ||
    pathname === ROUTES.reviewWrite ||
    pathname.startsWith(`${ROUTES.reviewWrite}/`)
  );
}

/** 호스트 매물 등록 플로우 */
function isHostInputPath(pathname: string) {
  return (
    pathname === ROUTES.hostAdd ||
    pathname === ROUTES.hostAddTime ||
    pathname === ROUTES.hostAddDetail ||
    pathname.startsWith(`${ROUTES.hostAdd}/`)
  );
}

export function shouldConfirmLeaveInputFlow(
  pathname: string,
  profile: ParticipantProfile,
  draft: HostRegistrationDraft,
  selectedScheduleId: string | null,
): boolean {
  if (isGuestInputPath(pathname)) {
    if (pathname === ROUTES.applyTerms) return true;
    if (pathname === ROUTES.reviewWrite) return true;
    return hasGuestSurveyProgress(profile) || Boolean(selectedScheduleId);
  }

  if (isHostInputPath(pathname)) {
    if (pathname === ROUTES.hostAddDetail) return true;
    if (pathname === ROUTES.hostAddTime) {
      return draft.pendingSchedules.length > 0;
    }
    return hasHostDraftProgress(draft);
  }

  return false;
}
