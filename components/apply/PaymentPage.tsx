"use client";

// Page: Layout-5.2 (Payment)

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { AppShell } from "@/components/layout/AppShell";
import { useApplication } from "@/components/providers/ApplicationProvider";
import { PageTransition } from "@/components/ui/PageTransition";
import {
  APPLICATION_SUCCESS_MESSAGE,
  ROUTES,
  TOUR_DEPOSIT_AMOUNT,
  TOUR_FEE_AMOUNT,
  TOUR_OPEN_EVENT_DISCOUNT,
} from "@/lib/constants";

export function PaymentPage() {
  const router = useRouter();
  const { completePayment } = useApplication();
  const [participants, setParticipants] = useState(1);
  const [slideProgress, setSlideProgress] = useState(0);
  const [isPaying, setIsPaying] = useState(false);

  const feeTotal = TOUR_FEE_AMOUNT * participants;
  const discount = TOUR_OPEN_EVENT_DISCOUNT * participants;
  const deposit = TOUR_DEPOSIT_AMOUNT;
  const payAmount = 0;
  const totalCharge = deposit;

  const handleSlide = (value: number) => {
    setSlideProgress(value);
    if (value >= 100 && !isPaying) {
      setIsPaying(true);
      const result = completePayment();
      if (!result.success) {
        alert(result.message ?? "결제에 실패했습니다.");
        setSlideProgress(0);
        setIsPaying(false);
        return;
      }
      alert(APPLICATION_SUCCESS_MESSAGE);
      router.replace(`${ROUTES.mypage}?view=schedule`);
    }
  };

  return (
    <AppShell showBottomTabs={false}>
      <PageTransition className="pb-32">
        <section className="mb-6 space-y-3 text-xs leading-relaxed text-gray-700">
          <h2 className="text-xl font-extrabold text-primary">
            집보러GO의 매너 약관에 동참해주세요!
          </h2>
          <p>
            매너 있는 임장 참여자가 되어 주세요. 무단 촬영·소음·훼손 등은
            삼가해 주세요.
          </p>
          <p>
            임장메이트의 안내를 따르지 않거나 비매너 행동이 확인될 경우 즉시
            퇴장 및 이용 제한이 될 수 있습니다.
          </p>
        </section>

        <div className="rounded-xl bg-gray-700 p-4 text-white">
          <div className="mb-4 flex items-center justify-between">
            <span className="text-lg font-extrabold text-primary">
              {totalCharge.toLocaleString("ko-KR")}원
            </span>
            <div className="flex items-center gap-2 text-xs">
              <span>참가 총 인원 수</span>
              <button
                type="button"
                onClick={() => setParticipants((n) => Math.max(1, n - 1))}
                className="flex h-6 w-6 items-center justify-center rounded bg-white/20"
              >
                −
              </button>
              <span className="font-bold">{participants}</span>
              <button
                type="button"
                onClick={() => setParticipants((n) => n + 1)}
                className="flex h-6 w-6 items-center justify-center rounded bg-white/20"
              >
                +
              </button>
            </div>
          </div>

          <dl className="space-y-1.5 text-[11px] text-gray-200">
            <div className="flex justify-between">
              <dt>
                임장비 {TOUR_FEE_AMOUNT.toLocaleString("ko-KR")}원 ×{" "}
                {participants}명
              </dt>
              <dd>{feeTotal.toLocaleString("ko-KR")}원</dd>
            </div>
            <div className="flex justify-between text-sky-300">
              <dt>[OPEN EVENT] 할인</dt>
              <dd>-{discount.toLocaleString("ko-KR")}원</dd>
            </div>
            <div className="flex justify-between">
              <dt>[No Show] 예약금</dt>
              <dd>{deposit.toLocaleString("ko-KR")}원</dd>
            </div>
            <dd className="text-[10px] text-gray-400">
              - 예약금은 No Show 확인 후 100% 환급.
            </dd>
          </dl>

          <div className="mt-4 space-y-1 border-t border-white/20 pt-3 text-xs">
            <div className="flex justify-between">
              <span>지불 금액</span>
              <span>{payAmount.toLocaleString("ko-KR")}원</span>
            </div>
            <div className="flex justify-between">
              <span>예약금</span>
              <span>{deposit.toLocaleString("ko-KR")}원</span>
            </div>
            <div className="flex justify-between font-extrabold text-primary">
              <span>총 결제 금액</span>
              <span>{totalCharge.toLocaleString("ko-KR")}원</span>
            </div>
          </div>
        </div>

        <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-0 right-0 z-30 mx-auto max-w-lg px-5">
          <div className="relative h-14 overflow-hidden rounded-full bg-gray-100 shadow-inner">
            <motion.div
              className="absolute inset-y-0 left-0 rounded-full bg-primary/25"
              style={{ width: `calc(${slideProgress}% + 3.5rem)` }}
            />
            <p
              className="pointer-events-none absolute inset-0 flex items-center justify-center pl-10 text-sm font-bold text-primary"
              style={{ opacity: Math.max(0, 1 - slideProgress / 50) }}
            >
              밀어서 결제하기
            </p>
            <input
              type="range"
              min={0}
              max={100}
              value={slideProgress}
              onChange={(e) => handleSlide(Number(e.target.value))}
              disabled={isPaying}
              className="slide-to-pay absolute inset-0 z-10 h-full w-full cursor-grab bg-transparent disabled:cursor-default"
              aria-label="밀어서 결제하기"
            />
          </div>
        </div>
      </PageTransition>

      <style jsx>{`
        .slide-to-pay {
          -webkit-appearance: none;
          appearance: none;
          margin: 0;
        }
        .slide-to-pay:focus {
          outline: none;
        }
        .slide-to-pay::-webkit-slider-runnable-track {
          background: transparent;
          height: 100%;
        }
        .slide-to-pay::-moz-range-track {
          background: transparent;
          height: 100%;
        }
        .slide-to-pay::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          height: 3rem;
          width: 3rem;
          margin-left: 0.25rem;
          border-radius: 9999px;
          background: var(--primary);
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='9 6 15 12 9 18'/%3E%3C/svg%3E");
          background-repeat: no-repeat;
          background-position: center;
          cursor: grab;
        }
        .slide-to-pay::-moz-range-thumb {
          height: 3rem;
          width: 3rem;
          border: none;
          border-radius: 9999px;
          background: var(--primary);
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='9 6 15 12 9 18'/%3E%3C/svg%3E");
          background-repeat: no-repeat;
          background-position: center;
          cursor: grab;
        }
        .slide-to-pay:disabled::-webkit-slider-thumb {
          cursor: default;
        }
        .slide-to-pay:disabled::-moz-range-thumb {
          cursor: default;
        }
      `}</style>
    </AppShell>
  );
}
