"use client";

// Page: Layout-3.1 / Layout-3.2 — 메인 투어 리스트

import { useApp } from "@/components/providers/AppProvider";
import { useApplication } from "@/components/providers/ApplicationProvider";
import { GuestTourFeed } from "@/components/main/GuestTourFeed";
import { popPanelSky, popSticker } from "@/lib/pop-ui";

function GuestEmptyFeed() {
  return (
    <div
      className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto py-6 pop-in"
      aria-label="Layout-3.1 빈 리스트"
    >
      <div className={popPanelSky}>
        <p className="text-[12px] font-semibold tracking-wide text-primary">
          soon · 곧 열릴 동네 투어
        </p>
        <h3 className="font-display mt-2 text-[1.45rem] leading-snug text-soft-black">
          실거주자와 걸으며
          <br />
          <span className="brand-underline text-primary">동네를 경험해 보세요</span>
        </h3>
        <p className="mt-3 text-[13px] font-medium leading-relaxed text-muted">
          수영장·커뮤니티·골목 분위기까지 — 사진으로는 볼 수 없는 현장을,
          동네 주민과 함께 걸어다닙니다.
        </p>
        <p className={`mt-4 ${popSticker}`}>
          &quot;수영장 있는 아파트… 구경해봤니?&quot;
        </p>
      </div>
      <p className="text-center text-[12px] font-medium text-muted">
        우리 동네를 소개하고 싶다면 오른쪽 위 투어 만들기
      </p>
    </div>
  );
}

export function PropertyList() {
  const { isHydrated: appHydrated } = useApp();
  const {
    registeredProperties,
    isHydrated: appContextHydrated,
  } = useApplication();

  const isHydrated = appHydrated && appContextHydrated;

  if (!isHydrated) {
    return <div className="flex-1" aria-hidden />;
  }

  // 이전 카드 × 숨김(guestHiddenPropertyIds)은 무시하고 등록된 투어를 모두 노출
  if (registeredProperties.length === 0) {
    return <GuestEmptyFeed />;
  }

  return <GuestTourFeed properties={registeredProperties} />;
}
