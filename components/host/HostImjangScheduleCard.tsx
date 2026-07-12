"use client";

// Page: Layout-7.2~7.4 (공통 컴포넌트 — 호스트 임장 매물카드)
// 모든 호스트 화면에서 이 컴포넌트만 사용한다. 페이지마다 카드를 따로 구현하지 말 것.
// 우측 액션(신청자 확인 / 상세보기 등)만 `action` 슬롯으로 주입한다.

import { splitScheduleDate } from "@/lib/host-utils";
import {
  TOUR_CARD_PHASE_LABELS,
  type TourCardPhase,
} from "@/lib/tour-card";

const PHASE_BADGE_CLASS: Record<TourCardPhase, string> = {
  created: "bg-sky-100 text-sky-700",
  has_applicants: "bg-amber-100 text-amber-800",
  approved: "bg-primary/15 text-primary",
  completed: "bg-gray-100 text-gray-600",
};

/** 카드 우측 액션 버튼 공통 스타일 (AppLink·button 어디에든 적용) */
export const HOST_CARD_ACTION_CLASS =
  "flex min-h-[56px] w-full flex-col items-center justify-center rounded-lg bg-primary px-1.5 py-2 text-center text-[10px] font-bold leading-tight text-white shadow-sm active:scale-[0.98]";

interface HostImjangScheduleCardProps {
  /** 아파트 단지명 — 카드 최좌측 */
  propertyName: string;
  /** 투어 날짜 (예: "2026-05-30 토요일") */
  dateLabel: string;
  /** 시간 표시 (예: "11:30 AM ~ 12:30 PM") */
  timeRange: string;
  /** 동네가이드 명 (예: "다온부동산") */
  agencyLabel: string;
  /** 한 줄 소개 */
  listingNote: string;
  /** 투어 코스 요약 */
  tourCourse?: string;
  /** 투어 카드 상태 */
  tourCardPhase?: TourCardPhase;
  /** 생성자 표시명 */
  creatorName?: string;
  /** 우측 액션 슬롯 (생략 시 액션 없는 요약 카드) */
  action?: React.ReactNode;
  /** 생성자 전용 보조 액션 (삭제 등) */
  manageAction?: React.ReactNode;
}

export function HostImjangScheduleCard({
  propertyName,
  dateLabel,
  timeRange,
  agencyLabel,
  listingNote,
  tourCourse,
  tourCardPhase,
  creatorName,
  action,
  manageAction,
}: HostImjangScheduleCardProps) {
  const { date, day } = splitScheduleDate(dateLabel);

  return (
    <article className="flex items-stretch gap-0 overflow-hidden rounded-xl border border-primary/15 bg-gradient-to-r from-sky-soft/50 to-white shadow-sm">
      {/* 1. 단지명 */}
      <div className="flex w-[4.75rem] shrink-0 flex-col justify-center border-r border-primary/10 bg-white/60 px-2.5 py-3">
        <p className="text-[11px] font-extrabold leading-snug text-primary line-clamp-4">
          {propertyName}
        </p>
      </div>

      {/* 2~5. 일정 정보 */}
      <div className="min-w-0 flex-1 space-y-1 px-3 py-3 text-[11px] leading-snug text-gray-800">
        <div className="flex flex-wrap items-center gap-1.5">
          {tourCardPhase ? (
            <span
              className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${PHASE_BADGE_CLASS[tourCardPhase]}`}
            >
              {TOUR_CARD_PHASE_LABELS[tourCardPhase]}
            </span>
          ) : null}
          {creatorName ? (
            <span className="text-[9px] font-medium text-gray-400">
              by {creatorName}
            </span>
          ) : null}
        </div>
        <div className="flex flex-wrap items-baseline gap-x-1.5">
          <span className="text-xs font-extrabold text-gray-900">{date}</span>
          {day ? (
            <span className="text-[10px] font-medium text-gray-500">{day}</span>
          ) : null}
        </div>
        <p className="font-bold text-gray-900">{timeRange}</p>
        <p className="text-[10px] font-semibold text-gray-600">
          {agencyLabel}
          {tourCourse ? (
            <>
              <span className="mx-1 text-gray-300" aria-hidden>
                ·
              </span>
              <span className="text-gray-700">{tourCourse}</span>
            </>
          ) : null}
        </p>
        {listingNote ? (
          <p className="text-[10px] text-gray-400 line-clamp-2">
            &ldquo;{listingNote}&rdquo;
          </p>
        ) : null}
      </div>

      {/* 6. 우측 액션 */}
      {action || manageAction ? (
        <div className="flex w-[84px] shrink-0 flex-col items-center justify-center gap-1.5 border-l border-primary/10 bg-white/40 p-2">
          {action}
          {manageAction}
        </div>
      ) : null}
    </article>
  );
}
