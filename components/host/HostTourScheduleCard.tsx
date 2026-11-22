"use client";

// Page: Layout-7.2~7.4 (공통 컴포넌트 — 호스트 투어 카드)
// 1줄 단지명(주황) · 2줄 투어 제목(검정) · 3줄 날짜·요일·시간(회색) · 신청 뱃지
// 카드 본문 클릭 → 투어 상세(/detail)

import { AppLink } from "@/components/ui/AppLink";
import { splitScheduleDate } from "@/lib/host-utils";
import { popBadge, popCard, popSticker } from "@/lib/pop-ui";

/** 신청 현황 뱃지 (클릭 가능한 AppLink에 적용) */
export const HOST_CARD_ACTION_CLASS = `${popBadge} text-center leading-tight active:scale-[0.98]`;

/** 완료 등 비활성 뱃지 */
export const HOST_CARD_BADGE_MUTED = popSticker;

interface HostTourScheduleCardProps {
  /** 단지명 */
  propertyName: string;
  /** 투어 날짜 (예: "2026-05-30 토요일") */
  dateLabel: string;
  /** 시간 표시 (예: "11:30 AM ~ 12:30 PM") */
  timeRange: string;
  /** 투어 제목 */
  tourNote: string;
  /** 카드 본문 클릭 시 이동 (투어 상세) */
  href?: string;
  /** 우측 뱃지·액션 슬롯 */
  action?: React.ReactNode;
  /** 삭제 등 보조 액션 */
  manageAction?: React.ReactNode;
}

export function HostTourScheduleCard({
  propertyName,
  dateLabel,
  timeRange,
  tourNote,
  href,
  action,
  manageAction,
}: HostTourScheduleCardProps) {
  const { date, day } = splitScheduleDate(dateLabel);
  const scheduleLine = [date, day, timeRange].filter(Boolean).join(" · ");

  const body = (
    <>
      <p className="text-[13px] font-bold leading-snug text-primary">
        {propertyName}
      </p>
      {tourNote ? (
        <p className="text-[15px] font-bold leading-snug text-soft-black">
          {tourNote}
        </p>
      ) : null}
      <p className="text-[12px] font-medium leading-snug text-muted">
        {scheduleLine}
      </p>
    </>
  );

  return (
    <article className={`${popCard} p-4`}>
      <div className="flex items-start gap-3">
        {href ? (
          <AppLink
            href={href}
            className="min-w-0 flex-1 space-y-1.5 outline-none"
          >
            {body}
          </AppLink>
        ) : (
          <div className="min-w-0 flex-1 space-y-1.5">{body}</div>
        )}

        {action || manageAction ? (
          <div className="flex shrink-0 flex-col items-end gap-2">
            {action}
            {manageAction}
          </div>
        ) : null}
      </div>
    </article>
  );
}
