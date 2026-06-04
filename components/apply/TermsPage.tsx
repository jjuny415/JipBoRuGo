"use client";

// Page: Layout-5.1 (Application-Terms of Agreement)

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { AppShell } from "@/components/layout/AppShell";
import { useApp } from "@/components/providers/AppProvider";
import { useApplication } from "@/components/providers/ApplicationProvider";
import { PageTransition } from "@/components/ui/PageTransition";
import {
  APP_NAME,
  APPLICATION_SUCCESS_MESSAGE,
  ROUTES,
  TOUR_PAYMENT_AMOUNT,
} from "@/lib/constants";

export function TermsPage() {
  const router = useRouter();
  const { displayName } = useApp();
  const { completePayment } = useApplication();
  const [agreed, setAgreed] = useState(false);

  const handlePayment = () => {
    if (!agreed) return;

    const result = completePayment();
    if (!result.success) {
      alert(result.message ?? "결제에 실패했습니다.");
      return;
    }

    alert(APPLICATION_SUCCESS_MESSAGE);
    router.replace(ROUTES.mypage);
  };

  return (
    <AppShell showBottomTabs={false}>
      <PageTransition className="pb-32">
        <section className="mb-6 space-y-2">
          <h2 className="text-2xl font-extrabold text-primary">
            {displayName}님! 집보러가요!
          </h2>
          <p className="text-sm leading-relaxed text-primary/90">
            입력하신 정보는 임장을 이끄는 임장메이트에게만 안전하게
            공유됩니다.
          </p>
        </section>

        <section className="mb-6">
          <h3 className="mb-3 text-base font-extrabold text-gray-900">
            4. 주의 사항
          </h3>
          <div className="mb-4 rounded-xl bg-gray-100 p-4 text-sm font-bold leading-relaxed text-gray-900">
            <p>현장 사진·영상 촬영은 미리 양해를 구해주세요!</p>
            <p className="mt-2">
              임장리더인 임장메이트의 통제에 따라주세요!
            </p>
          </div>
          <div className="space-y-4 text-xs leading-relaxed text-gray-700">
            <p>
              매너 있는 임장 참여자가 되어 주세요. 타인의 사유 재산을 존중하고,
              소음·훼손 등 이웃에게 피해가 가지 않도록 유의해 주세요.
            </p>
            <p>
              임장메이트의 안내를 따르지 않거나 비매너 행동이 확인될 경우,
              즉시 퇴장 조치되며 서비스 이용이 영구 제한될 수 있습니다.
            </p>
          </div>
        </section>

        <label className="mb-6 flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-gray-800">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 accent-primary"
          />
          <span>
            위 사항들을 충분히 읽고 이해하였으며, 매너 있는 임장 규칙을
            준수할 것에 동의합니다.
          </span>
        </label>

        <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-0 right-0 z-30 mx-auto max-w-lg px-5">
          <motion.button
            key={agreed ? "payment-active" : "payment-disabled"}
            type="button"
            disabled={!agreed}
            onClick={handlePayment}
            initial={agreed ? { scale: 0.88, y: 8 } : { scale: 1, y: 0 }}
            animate={
              agreed
                ? { scale: 1, y: 0, backgroundColor: "#E91E63" }
                : { scale: 1, y: 0, backgroundColor: "#9CA3AF" }
            }
            whileTap={agreed ? { scale: 0.97 } : undefined}
            transition={{
              type: "spring",
              stiffness: 520,
              damping: 16,
            }}
            className="flex w-full items-center justify-center gap-2 rounded-xl py-4 text-base font-extrabold text-white shadow-lg disabled:cursor-not-allowed"
          >
            <span>{APP_NAME}</span>
            <span>
              {TOUR_PAYMENT_AMOUNT.toLocaleString("ko-KR")}원 결제
            </span>
          </motion.button>
        </div>
      </PageTransition>
    </AppShell>
  );
}
