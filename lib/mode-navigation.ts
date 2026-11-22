// Page: Layout-3~7 — 입력 중 화면 이탈 확인

import { ROUTES } from "@/lib/constants";
import type { HostRegistrationDraft } from "@/types/host-property";

export const LEAVE_CONFIRM_MESSAGE =
  "페이지를 나가면 저장되지 않은 정보는 사라집니다. 나가시겠습니까?";

function hasHostDraftProgress(draft: HostRegistrationDraft) {
  return (
    Boolean(draft.name.trim()) ||
    Boolean(draft.searchQuery.trim()) ||
    Boolean(draft.tourUnit.trim()) ||
    draft.tourComponents.length > 0 ||
    draft.pendingSchedules.length > 0
  );
}

/** 투어 열기 입력 플로우 */
export function shouldConfirmLeaveInputFlow(
  pathname: string,
  draft: HostRegistrationDraft,
): boolean {
  if (
    pathname === ROUTES.hostAdd ||
    pathname === ROUTES.hostAddTime ||
    pathname.startsWith(`${ROUTES.hostAdd}/`)
  ) {
    if (pathname === ROUTES.hostAddTime) {
      return draft.pendingSchedules.length > 0;
    }
    return hasHostDraftProgress(draft);
  }

  return false;
}
