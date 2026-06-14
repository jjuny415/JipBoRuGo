"use client";

// Page: Layout-5 (Application)

import { useEffect } from "react";
import { AppLink } from "@/components/ui/AppLink";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { AppShell } from "@/components/layout/AppShell";
import { useApp } from "@/components/providers/AppProvider";
import { useApplication } from "@/components/providers/ApplicationProvider";
import { SurveyQuestionBlock } from "@/components/apply/SurveyQuestionBlock";
import { PageTransition } from "@/components/ui/PageTransition";
import { ROUTES } from "@/lib/constants";
import { SURVEY_QUESTIONS } from "@/lib/application-questions";

export function ApplicationPage() {
  const router = useRouter();
  const { displayName } = useApp();
  const {
    isSurveyComplete,
    selectedScheduleId,
    applicationSurveyCompleted,
    isHydrated,
  } = useApplication();

  useEffect(() => {
    if (!isHydrated) return;
    if (applicationSurveyCompleted && selectedScheduleId) {
      router.replace(ROUTES.applyTerms);
    }
  }, [isHydrated, applicationSurveyCompleted, selectedScheduleId, router]);

  const handleNext = () => {
    if (!isSurveyComplete) return;
    if (!selectedScheduleId) {
      router.push(ROUTES.detail);
      return;
    }
    router.push(ROUTES.applyTerms);
  };

  return (
    <AppShell showBottomTabs={false}>
      <PageTransition className="pb-28">
        <section className="mb-6 space-y-2">
          <h2 className="text-2xl font-extrabold text-primary">
            {displayName}님! 집보러가요!
          </h2>
          <p className="text-sm leading-relaxed text-primary/90">
            보다 만족스러운 임장 결과를 위해 아래 맞춤형 정보를 입력해 주세요!
            입력하신 정보는 임장을 이끄는 임장메이트에게만 안전하게
            공유됩니다.
          </p>
        </section>

        <div className="space-y-8">
          {SURVEY_QUESTIONS.map((question) => (
            <SurveyQuestionBlock key={question.field} question={question} />
          ))}

          <section>
            <h3 className="mb-3 text-sm font-extrabold text-primary">
              5. 주의 사항
            </h3>
            <div className="rounded-xl bg-gray-100 p-4 text-sm font-bold leading-relaxed text-gray-900">
              <p>현장 사진·영상 촬영은 미리 양해를 구해주세요!</p>
              <p className="mt-2">
                임장리더인 임장메이트의 통제에 따라주세요!
              </p>
            </div>
          </section>
        </div>

        <AnimatePresence>
          {isSurveyComplete ? (
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-0 right-0 z-30 mx-auto max-w-lg px-5"
            >
              <button
                type="button"
                onClick={handleNext}
                className="w-full rounded-xl bg-primary py-4 text-base font-extrabold text-white shadow-lg"
              >
                다음
              </button>
            </motion.div>
          ) : null}
        </AnimatePresence>

        {!selectedScheduleId ? (
          <p className="mt-6 text-center text-xs text-gray-500">
            일정을 먼저 선택해 주세요.{" "}
            <AppLink
              href={ROUTES.detail}
              className="font-semibold text-primary underline"
            >
              상세 페이지로 이동
            </AppLink>
          </p>
        ) : null}
      </PageTransition>
    </AppShell>
  );
}
