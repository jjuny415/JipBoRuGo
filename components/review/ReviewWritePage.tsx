"use client";

// Page: Layout-6.2 (Review — 리뷰 작성)

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { useApplication } from "@/components/providers/ApplicationProvider";
import { ReviewFormShell } from "@/components/review/ReviewFormShell";
import {
  PRESET_REVIEW_ITEMS,
  PRESET_SCORE_TAGS,
  STAR_LABELS,
  createDefaultReviewDraft,
} from "@/lib/review-presets";
import { ROUTES } from "@/lib/constants";
import { toPath } from "@/lib/paths";

export function ReviewWritePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const bookingId = searchParams.get("bookingId");

  const {
    appliedBookings,
    submitReview,
    hasReviewForBooking,
    isBookingTourCompleted,
    isHydrated,
  } = useApplication();

  const [draft, setDraft] = useState(createDefaultReviewDraft);

  const booking = appliedBookings.find((b) => b.id === bookingId);

  if (!isHydrated) {
    return <ReviewFormShell><div className="flex-1" /></ReviewFormShell>;
  }

  if (!booking) {
    return (
      <ReviewFormShell closeHref={ROUTES.mypage}>
        <p className="py-12 text-center text-sm text-gray-500">
          리뷰 대상 일정을 찾을 수 없습니다.
        </p>
      </ReviewFormShell>
    );
  }

  const togglePresetScore = (id: string) => {
    setDraft((prev) => ({
      ...prev,
      presetScoreIds: prev.presetScoreIds.includes(id)
        ? prev.presetScoreIds.filter((v) => v !== id)
        : [...prev.presetScoreIds, id],
    }));
  };

  const togglePresetReview = (text: string) => {
    setDraft((prev) => ({
      ...prev,
      presetReviewTexts: prev.presetReviewTexts.includes(text)
        ? prev.presetReviewTexts.filter((v) => v !== text)
        : [...prev.presetReviewTexts, text],
    }));
  };

  const handleSubmit = () => {
    if (!bookingId) return;
    const result = submitReview(bookingId, draft);
    if (!result.success) {
      alert(result.message);
      return;
    }
    alert("임장 후기가 전송되었습니다!");
    router.push(toPath(ROUTES.reviewList, { hostKey: result.hostKey }));
  };

  const canWrite =
    isBookingTourCompleted(booking.id) && !hasReviewForBooking(booking.id);

  return (
    <ReviewFormShell closeHref={ROUTES.mypage}>
      {!canWrite ? (
        <p className="py-12 text-center text-sm text-gray-500">
          {hasReviewForBooking(booking.id)
            ? "이미 작성한 리뷰가 있습니다."
            : "임장 완료 후 리뷰를 작성할 수 있습니다."}
        </p>
      ) : (
        <>
          {/* Section 1: Star Assessment */}
          <section className="mb-8" data-section="1">
            <h2 className="mb-4 text-base font-extrabold text-gray-900">
              이번 임장은 만족스러우셨나요?
            </h2>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <motion.button
                  key={star}
                  type="button"
                  whileTap={{ scale: 0.92 }}
                  onClick={() => setDraft((p) => ({ ...p, starRating: star }))}
                  className={[
                    star <= draft.starRating ? "text-primary" : "text-gray-300",
                  ].join(" ")}
                  aria-label={`${star}점`}
                >
                  {star <= draft.starRating ? "★" : "☆"}
                </motion.button>
              ))}
            </div>
            <p className="mt-2 text-sm font-semibold text-primary">
              {STAR_LABELS[draft.starRating]}
            </p>
          </section>

          {/* Section 2: Preset Score */}
          <section className="mb-8" data-section="2">
            <h2 className="mb-3 text-sm font-extrabold text-gray-900">
              Section 2. Preset Score
            </h2>
            <div className="space-y-2">
              {PRESET_SCORE_TAGS.map((tag) => {
                const selected = draft.presetScoreIds.includes(tag.id);
                return (
                  <motion.button
                    key={tag.id}
                    type="button"
                    whileTap={{ scale: 0.98 }}
                    onClick={() => togglePresetScore(tag.id)}
                    className={[
                      "w-full rounded-xl px-4 py-3 text-left text-xs font-medium leading-snug",
                      selected
                        ? "bg-sky-50 text-primary ring-2 ring-primary/40"
                        : "bg-gray-100 text-gray-700",
                    ].join(" ")}
                  >
                    {tag.label}
                  </motion.button>
                );
              })}
            </div>
          </section>

          {/* Section 3: Preset Review (기본 3개 선택) */}
          <section className="mb-8" data-section="3">
            <h2 className="mb-3 text-sm font-extrabold text-gray-900">
              Section 3. Preset Review
            </h2>
            <div className="space-y-3">
              {PRESET_REVIEW_ITEMS.map((text) => (
                <label
                  key={text}
                  className="flex cursor-pointer items-start gap-3 rounded-xl bg-gray-50 p-3 text-xs leading-relaxed text-gray-800"
                >
                  <input
                    type="checkbox"
                    checked={draft.presetReviewTexts.includes(text)}
                    onChange={() => togglePresetReview(text)}
                    className="mt-0.5 accent-primary"
                  />
                  <span>{text}</span>
                </label>
              ))}
            </div>
          </section>

          {/* Section 4: Individual Review */}
          <section className="mb-8" data-section="4">
            <h2 className="mb-3 text-sm font-extrabold text-gray-900">
              Section 4. Individual Reviews
            </h2>
            <textarea
              value={draft.customMessage}
              onChange={(e) =>
                setDraft((p) => ({ ...p, customMessage: e.target.value }))
              }
              placeholder="감사의 메시지를 보내보세요!"
              rows={4}
              className="w-full resize-none rounded-xl bg-gray-200 px-4 py-3 text-sm text-gray-800 outline-none placeholder:text-gray-500 focus:ring-2 focus:ring-primary/30"
            />
          </section>

          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            onClick={handleSubmit}
            className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-0 right-0 z-30 mx-auto max-w-lg px-5"
          >
            <span className="flex w-full items-center justify-center rounded-xl bg-primary py-4 text-base font-extrabold text-white shadow-lg">
              임장 후기 보내기
            </span>
          </motion.button>
        </>
      )}
    </ReviewFormShell>
  );
}
