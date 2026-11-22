"use client";

// Page: Layout-7.1.1 (Host — List Adding) — Section 3 투어 플랜

import { AnimatePresence, motion } from "framer-motion";
import {
  hostChip,
  hostSectionSubtitle,
  hostSectionTitle,
  hostSoftPanelPadded,
} from "@/lib/host-ui";
import { popCard, popSticker } from "@/lib/pop-ui";

export const TOUR_COMPONENT_OPTIONS = [
  "커뮤니티센터",
  "헬스장",
  "키즈카페",
  "학군 중·고등학교",
  "단지 내부",
  "교통(지하철/버스)",
  "학군 초등학교",
  "거주자 인터뷰",
] as const;

interface TourPlanSelectorProps {
  selected: string[];
  onChange: (next: string[]) => void;
}

function FlowArrow() {
  return (
    <span className="mx-0.5 shrink-0 text-primary/40" aria-hidden>
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path
          d="M3 8h8M9 5l3 3-3 3"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

export function TourPlanSelector({ selected, onChange }: TourPlanSelectorProps) {
  const toggleComponent = (name: string) => {
    if (selected.includes(name)) {
      onChange(selected.filter((item) => item !== name));
      return;
    }
    onChange([...selected, name]);
  };

  const removeFromFlow = (name: string) => {
    onChange(selected.filter((item) => item !== name));
  };

  return (
    <section className="mb-6 pop-in" data-section="3">
      <h3 className={`mb-2.5 ${hostSectionTitle}`}>투어 플랜</h3>
      <div className={hostSoftPanelPadded}>
        <p className={`mb-3 ${hostSectionSubtitle}`}>
          방문할 스팟을 순서대로 선택하면 투어 코스가 완성돼요
        </p>
        <div className="mb-4 flex flex-wrap gap-2">
          {TOUR_COMPONENT_OPTIONS.map((name) => {
            const isSelected = selected.includes(name);
            return (
              <button
                key={name}
                type="button"
                onClick={() => toggleComponent(name)}
                aria-pressed={isSelected}
                className={[
                  "transition-all active:scale-[0.98]",
                  isSelected
                    ? "rounded-full bg-white/70 px-3 py-2 text-[12px] font-semibold text-muted line-through decoration-muted/40 ring-1 ring-primary/8"
                    : hostChip,
                ].join(" ")}
              >
                {name}
              </button>
            );
          })}
        </div>

        <div className="border-t border-primary/10 pt-4">
          <div className="mb-3 flex items-center gap-2">
            <p className="text-[13px] font-bold tracking-wide text-primary">
              투어 흐름
            </p>
            {selected.length > 0 ? (
              <span className={popSticker}>{selected.length}단계</span>
            ) : null}
          </div>

          {selected.length === 0 ? (
            <p className={`py-4 text-center ${hostSectionSubtitle}`}>
              위에서 스팟을 선택하면
              <br />
              이곳에 순서대로 표시돼요
            </p>
          ) : (
            <div className="flex items-stretch gap-0 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <AnimatePresence initial={false} mode="popLayout">
                {selected.map((name, index) => (
                  <motion.div
                    key={name}
                    layout
                    initial={{ opacity: 0, scale: 0.85, x: 12 }}
                    animate={{ opacity: 1, scale: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.85, x: -8 }}
                    transition={{ type: "spring", stiffness: 420, damping: 28 }}
                    className="flex shrink-0 items-center"
                  >
                    {index > 0 ? <FlowArrow /> : null}
                    <motion.button
                      type="button"
                      layout
                      onClick={() => removeFromFlow(name)}
                      title={`${name} 제거`}
                      className={`${popCard} flex min-w-[5.5rem] max-w-[7.5rem] flex-col items-center gap-1.5 px-2.5 py-3 text-center`}
                    >
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
                        {index + 1}
                      </span>
                      <span className="text-[11px] font-bold leading-tight text-soft-black">
                        {name}
                      </span>
                    </motion.button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}

          {selected.length > 0 ? (
            <p className="mt-3 text-[11px] font-medium text-muted">
              카드를 탭하면 흐름에서 제거할 수 있어요
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
