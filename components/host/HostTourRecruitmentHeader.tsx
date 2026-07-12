"use client";

// Page: Layout-7.2 (Host — Card Detail) — Section 3 투어 모집 헤더

import { AppLink } from "@/components/ui/AppLink";
import { hostSoftPanelPadded } from "@/lib/host-ui";

interface HostTourRecruitmentHeaderProps {
  scheduleCount: number;
  addHref: string;
}

export function HostTourRecruitmentHeader({
  scheduleCount,
  addHref,
}: HostTourRecruitmentHeaderProps) {
  return (
    <section
      className="mb-4"
      data-section="3"
      aria-label="Section 3 — 투어 모집"
    >
      <div className={`relative overflow-hidden shadow-sm ${hostSoftPanelPadded}`}>
        <div className="relative flex items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="mb-1 text-[11px] font-semibold tracking-wide text-primary/70">
              이웃에게 전하는 초대
            </p>
            <h3 className="text-lg font-extrabold leading-snug text-gray-900">
              당신의 동네를
              <br />
              보여주세요!
            </h3>
            {scheduleCount > 0 ? (
              <p className="mt-2 text-[11px] font-medium text-gray-500">
                지금{" "}
                <span className="font-extrabold text-primary">
                  {scheduleCount}건
                </span>
                의 투어를 모집하고 있어요
              </p>
            ) : (
              <p className="mt-2 text-[11px] font-medium text-gray-500">
                첫 투어 일정을 만들어 보세요
              </p>
            )}
          </div>

          <AppLink
            href={addHref}
            className="group flex shrink-0 flex-col items-center gap-2 rounded-xl border border-primary/20 bg-white px-3 py-3 shadow-sm transition-transform active:scale-[0.97]"
            aria-label="투어 일정 생성"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-2xl font-light leading-none text-white shadow-sm">
              +
            </span>
            <span className="text-center text-[10px] font-extrabold leading-tight text-primary">
              투어 일정
              <br />
              생성
            </span>
          </AppLink>
        </div>
      </div>
    </section>
  );
}
