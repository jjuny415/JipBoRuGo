"use client";

// Page: Layout-5.1 (Application-Terms of Agreement)

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { AppShell } from "@/components/layout/AppShell";
import { PageTransition } from "@/components/ui/PageTransition";
import { APP_NAME, ROUTES, TOUR_FEE_AMOUNT } from "@/lib/constants";

export function TermsPage() {
  const router = useRouter();
  const [agreed, setAgreed] = useState(false);

  const handlePayment = () => {
    if (!agreed) return;
    router.push(ROUTES.applyPayment);
  };

  return (
    <AppShell showBottomTabs={false}>
      <PageTransition className="pb-32">
        <section className="mb-6 space-y-3">
          <h2 className="text-xl font-extrabold text-primary">
            {APP_NAME}의 매너 약관에 동참해주세요!
          </h2>
          <p className="text-sm leading-relaxed text-gray-700">
            매너 있는 임장 참여자가 되어 주세요. 타인의 사유 재산을 존중하고,
            무단 촬영·소음·훼손 등 이웃에게 피해가 가지 않도록 유의해 주세요.
          </p>
          <p className="text-sm leading-relaxed text-gray-700">
            임장메이트의 안내를 따르지 않거나 비매너 행동이 확인될 경우,
            즉시 퇴장 조치되며 서비스 이용이 영구 제한될 수 있습니다.
          </p>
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

        <p className="mb-4 text-center text-sm text-gray-500">
          <span className="line-through">
            {TOUR_FEE_AMOUNT.toLocaleString("ko-KR")}원
          </span>
          <span className="ml-2 font-bold text-primary">0원</span>
        </p>

        <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-0 right-0 z-30 mx-auto max-w-lg px-5">
          <motion.button
            type="button"
            disabled={!agreed}
            onClick={handlePayment}
            whileTap={agreed ? { scale: 0.97 } : undefined}
            className="flex w-full items-center justify-center rounded-xl bg-primary py-4 text-base font-extrabold text-white shadow-lg disabled:cursor-not-allowed disabled:bg-gray-400"
          >
            집보러 GO 결제하기
          </motion.button>
        </div>
      </PageTransition>
    </AppShell>
  );
}
