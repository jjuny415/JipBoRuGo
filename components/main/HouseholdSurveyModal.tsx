"use client";

// Page: Layout-3.3 (Main Page-Guest-Pop Up)

import { AnimatePresence, motion } from "framer-motion";
import { useApp } from "@/components/providers/AppProvider";
import { HOUSEHOLD_SURVEY_OPTIONS } from "@/lib/household-survey";

interface HouseholdSurveyModalProps {
  open: boolean;
  onClose: () => void;
  onSelect: (composition: string) => void;
}

export function HouseholdSurveyModal({
  open,
  onClose,
  onSelect,
}: HouseholdSurveyModalProps) {
  const { displayName } = useApp();

  return (
    <AnimatePresence>
      {open ? (
        <>
          <motion.button
            type="button"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/40"
            aria-label="닫기"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            className="fixed inset-x-5 top-[28%] z-50 mx-auto max-w-lg rounded-2xl bg-primary px-5 py-6 text-white shadow-xl"
            role="dialog"
            aria-labelledby="household-survey-title"
          >
            <button
              type="button"
              onClick={onClose}
              className="absolute right-4 top-3 text-2xl font-light leading-none"
              aria-label="닫기"
            >
              ×
            </button>
            <div className="space-y-3 pr-6 text-center">
              <p className="text-sm font-bold">
                {displayName}님의 임장을 응원합니다!
              </p>
              <p className="text-xs leading-relaxed opacity-95">
                딱 맞는 집을 보러 가실 수 있도록 {displayName}님의 이야기를
                들려주세요!
              </p>
              <p
                id="household-survey-title"
                className="pt-2 text-sm font-extrabold"
              >
                세대 구성이 어떻게 되시나요?
              </p>
            </div>
            <div className="mt-5 grid grid-cols-3 gap-2">
              {HOUSEHOLD_SURVEY_OPTIONS.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => onSelect(option)}
                  className="rounded-lg bg-white px-2 py-3 text-xs font-bold text-primary shadow-sm active:scale-[0.98]"
                >
                  {option}
                </button>
              ))}
            </div>
          </motion.div>
        </>
      ) : null}
    </AnimatePresence>
  );
}
