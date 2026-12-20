"use client";

// Page: Layout-5.2 (Payment)

import { useEffect, useRef, useState } from "react";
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
import { trackEvent } from "@/lib/analytics";
import { popBadge, popCard, popSectionTitle } from "@/lib/pop-ui";

export function PaymentPage() {
  const router = useRouter();
  const { completePayment, selectedScheduleId } = useApplication();
  const [participants, setParticipants] = useState(1);
  const [slideProgress, setSlideProgress] = useState(0);
  const [isPaying, setIsPaying] = useState(false);
  const viewTracked = useRef(false);

  useEffect(() => {
    if (viewTracked.current || !selectedScheduleId) return;
    viewTracked.current = true;
    trackEvent("payment_view", { scheduleId: selectedScheduleId });
  }, [selectedScheduleId]);

  const feeTotal = TOUR_FEE_AMOUNT * participants;
  const discount = TOUR_OPEN_EVENT_DISCOUNT * participants;
  const deposit = TOUR_DEPOSIT_AMOUNT;
  const payAmount = 0;
  const totalCharge = deposit;

  const handleSlide = async (value: number) => {
    setSlideProgress(value);
    if (value >= 100 && !isPaying) {
      setIsPaying(true);
      trackEvent("payment_slide", {
        scheduleId: selectedScheduleId,
        participants,
        amount: totalCharge,
      });
      const result = await completePayment();
      if (!result.success) {
        alert(result.message ?? "티켓을 받지 못했어요. 잠시 후 다시 밀어 주세요.");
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
        <section className="mb-5 space-y-2">
          <span className={popBadge}>🎟 보딩패스</span>
          <h2 className={popSectionTitle}>투어 티켓 발급</h2>
          <p className="text-[13px] leading-relaxed text-muted">
            매너 있는 투어 참여자가 되어 주세요. 무단 촬영·소음·훼손 등은
            삼가해 주세요. 동네 선배의 안내를 따르지 않으면 이용이 제한될 수
            있습니다.
          </p>
        </section>

        <div className={`${popCard} mb-6 overflow-hidden p-0`}>
          <div className="bg-gradient-to-br from-primary to-primary-deep px-5 py-4 text-white">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold tracking-wide opacity-90">
                ZipBoRuGo Tour Ticket
              </span>
              <span className="text-xl" aria-hidden>
                🎟
              </span>
            </div>
            <p className="mt-1 font-display text-[1.75rem] leading-none">
              {totalCharge.toLocaleString("ko-KR")}원
            </p>
          </div>

          <div className="space-y-4 px-5 py-5">
            <div className="flex items-center justify-between text-[13px]">
              <span className="font-medium text-muted">참가 총 인원</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setParticipants((n) => Math.max(1, n - 1))}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-sky-soft text-sm font-bold text-primary"
                >
                  −
                </button>
                <span className="min-w-[1.5rem] text-center text-[15px] font-bold text-soft-black">
                  {participants}
                </span>
                <button
                  type="button"
                  onClick={() => setParticipants((n) => n + 1)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-sky-soft text-sm font-bold text-primary"
                >
                  +
                </button>
              </div>
            </div>

            <dl className="space-y-2 text-[12px] text-muted">
              <div className="flex justify-between">
                <dt>
                  투어 참가비 {TOUR_FEE_AMOUNT.toLocaleString("ko-KR")}원 ×{" "}
                  {participants}명
                </dt>
                <dd className="font-medium text-soft-black">
                  {feeTotal.toLocaleString("ko-KR")}원
                </dd>
              </div>
              <div className="flex justify-between text-primary">
                <dt>[OPEN EVENT] 할인</dt>
                <dd className="font-semibold">
                  -{discount.toLocaleString("ko-KR")}원
                </dd>
              </div>
              <div className="flex justify-between">
                <dt>[No Show] 예약금</dt>
                <dd className="font-medium text-soft-black">
                  {deposit.toLocaleString("ko-KR")}원
                </dd>
              </div>
              <p className="text-[11px] text-muted/80">
                예약금은 No Show 확인 후 100% 환급됩니다.
              </p>
            </dl>

            <div className="space-y-2 border-t border-primary/10 pt-4 text-[13px]">
              <div className="flex justify-between text-muted">
                <span>지불 금액</span>
                <span className="font-medium text-soft-black">
                  {payAmount.toLocaleString("ko-KR")}원
                </span>
              </div>
              <div className="flex justify-between font-bold text-soft-black">
                <span>총 결제 금액</span>
                <span className="text-primary">
                  {totalCharge.toLocaleString("ko-KR")}원
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-0 right-0 z-30 mx-auto max-w-lg px-5">
          <div className="relative h-14 overflow-hidden rounded-full bg-white shadow-[0_8px_20px_rgba(255,90,31,0.18)] ring-1 ring-primary/10">
            <motion.div
              className="absolute inset-y-0 left-0 rounded-full bg-primary/15"
              style={{ width: `calc(${slideProgress}% + 3.5rem)` }}
            />
            <p
              className="pointer-events-none absolute inset-0 flex items-center justify-center pl-10 text-sm font-bold text-soft-black"
              style={{ opacity: Math.max(0, 1 - slideProgress / 50) }}
            >
              밀어서 티켓 받기 🎟
            </p>
            <input
              type="range"
              min={0}
              max={100}
              value={slideProgress}
              onChange={(e) => void handleSlide(Number(e.target.value))}
              disabled={isPaying}
              className="slide-to-pay absolute inset-0 z-10 h-full w-full cursor-grab bg-transparent disabled:cursor-default"
              aria-label="밀어서 티켓 받기"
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
          border: none;
          background: var(--primary);
          box-shadow: 0 8px 20px rgba(255, 90, 31, 0.35);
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
          box-shadow: 0 8px 20px rgba(255, 90, 31, 0.35);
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
