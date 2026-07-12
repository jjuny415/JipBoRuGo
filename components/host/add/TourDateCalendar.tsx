"use client";

// Page: Layout-7.1.2 (Section 1 — Date 설정)

import { useMemo } from "react";
import {
  WEEKDAY_LABELS,
  buildMonthGrid,
  formatMonthTitle,
  isPastDay,
  isSameDay,
  shiftMonth,
} from "@/lib/calendar";
import { hostSoftPanelPadded } from "@/lib/host-ui";

interface TourDateCalendarProps {
  selectedDate: Date;
  viewYear: number;
  viewMonth: number;
  onSelectDate: (date: Date) => void;
  onViewMonthChange: (year: number, month: number) => void;
}

export function TourDateCalendar({
  selectedDate,
  viewYear,
  viewMonth,
  onSelectDate,
  onViewMonthChange,
}: TourDateCalendarProps) {
  const today = useMemo(() => new Date(), []);
  const monthCells = useMemo(
    () => buildMonthGrid(viewYear, viewMonth),
    [viewYear, viewMonth],
  );

  const goPrevMonth = () => {
    const next = shiftMonth(viewYear, viewMonth, -1);
    onViewMonthChange(next.year, next.month);
  };

  const goNextMonth = () => {
    const next = shiftMonth(viewYear, viewMonth, 1);
    onViewMonthChange(next.year, next.month);
  };

  return (
    <section data-section="1" aria-label="투어 날짜 선택">
      <div className={hostSoftPanelPadded}>
        <div className="mb-3 flex items-center justify-between">
          <button
            type="button"
            onClick={goPrevMonth}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-lg text-gray-600 transition-colors hover:bg-primary/5 active:scale-95"
            aria-label="이전 달"
          >
            ‹
          </button>
          <p className="text-sm font-extrabold text-gray-900">
            {formatMonthTitle(viewYear, viewMonth)}
          </p>
          <button
            type="button"
            onClick={goNextMonth}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-lg text-gray-600 transition-colors hover:bg-primary/5 active:scale-95"
            aria-label="다음 달"
          >
            ›
          </button>
        </div>

        <div className="mb-1 grid grid-cols-7 gap-1">
          {WEEKDAY_LABELS.map((label, index) => (
            <div
              key={label}
              className={[
                "py-1 text-center text-[10px] font-bold",
                index === 0
                  ? "text-primary"
                  : index === 6
                    ? "text-sky-500"
                    : "text-gray-500",
              ].join(" ")}
            >
              {label}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {monthCells.map((date, index) => {
            if (!date) {
              return <div key={`empty-${index}`} className="h-9" aria-hidden />;
            }

            const selected = isSameDay(date, selectedDate);
            const isToday = isSameDay(date, today);
            const disabled = isPastDay(date, today);
            const dayOfWeek = date.getDay();

            return (
              <button
                key={date.toISOString()}
                type="button"
                disabled={disabled}
                onClick={() => onSelectDate(date)}
                className={[
                  "flex h-9 items-center justify-center rounded-lg text-sm tabular-nums transition-colors",
                  selected
                    ? "bg-primary font-extrabold text-white"
                    : disabled
                      ? "cursor-not-allowed text-gray-300"
                      : dayOfWeek === 0
                        ? "font-bold text-primary hover:bg-primary/5"
                        : dayOfWeek === 6
                          ? "font-bold text-sky-500 hover:bg-sky-50"
                          : isToday
                            ? "font-bold text-primary ring-1 ring-primary/30"
                            : "text-gray-800 hover:bg-primary/5",
                ].join(" ")}
                aria-pressed={selected}
                aria-label={`${date.getDate()}일`}
              >
                {date.getDate()}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
