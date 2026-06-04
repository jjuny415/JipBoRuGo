"use client";

// Page: Layout-8 (Host Mode 3 - My Page)

import { useApplication } from "@/components/providers/ApplicationProvider";

export function HostCompletedScheduleSection() {
  const { getCompletedSchedules, isHydrated } = useApplication();
  const completed = getCompletedSchedules();

  if (!isHydrated) {
    return <div className="h-24" aria-hidden />;
  }

  return (
    <section>
      <h3 className="mb-3 text-base font-extrabold text-primary">
        완료한 일정 {completed.length}건
      </h3>

      {completed.length === 0 ? (
        <p className="rounded-xl border border-dashed border-sky-200 py-8 text-center text-sm text-gray-500">
          아직 완료한 임장 일정이 없습니다.
        </p>
      ) : (
        <div className="overflow-hidden rounded-xl border border-primary/40">
          <div className="grid grid-cols-[1.1fr_1fr_auto] gap-1 border-b border-primary/30 bg-sky-50/80 px-2 py-2 text-[10px] font-bold text-primary">
            <span>시간</span>
            <span>임장메이트</span>
            <span className="text-center">상세보기/신청</span>
          </div>
          <ul className="divide-y divide-primary/20">
            {completed.map((item) => (
              <li
                key={item.scheduleId}
                className="grid grid-cols-[1.1fr_1fr_auto] items-stretch gap-1 p-2 text-[10px]"
              >
                <div className="rounded border border-gray-200 px-2 py-2 leading-snug text-gray-800">
                  <p className="font-semibold">{item.dateLabel}</p>
                  <p>{item.timeRange}</p>
                </div>
                <div className="flex items-center rounded border-2 border-primary/70 px-2 py-2 text-center font-semibold leading-snug text-gray-800">
                  {item.tourMateLabel}
                </div>
                <div className="flex items-center justify-center">
                  <span className="flex min-h-[52px] min-w-[72px] items-center justify-center rounded-lg bg-primary px-2 py-2 text-center text-[10px] font-bold text-white">
                    완료
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
