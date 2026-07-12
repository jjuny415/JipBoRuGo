"use client";

// Page: Layout-6.2.1 (Review — 리뷰 집계)

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useApp } from "@/components/providers/AppProvider";
import { useApplication } from "@/components/providers/ApplicationProvider";
import { ReviewFormShell } from "@/components/review/ReviewFormShell";
import { formatReviewTime } from "@/lib/review-utils";
import { MAX_BEST_REVIEWS } from "@/lib/review-presets";
import { ROUTES } from "@/lib/constants";
import type { TourReview } from "@/types/review";

export function ReviewListPage() {
  const searchParams = useSearchParams();
  const hostKeyParam = searchParams.get("hostKey");
  const { isHostMode } = useApp();
  const {
    getReviewSummary,
    getReviewsForHost,
    getPrimaryHostKey,
    replyToReview,
    toggleBestReview,
    suspendReview,
    bestReviewIds,
    isHydrated,
  } = useApplication();

  const [selectedReview, setSelectedReview] = useState<TourReview | null>(null);
  const [replyText, setReplyText] = useState("");
  const [showReplyInput, setShowReplyInput] = useState(false);

  const hostKey = hostKeyParam ?? getPrimaryHostKey();

  if (!isHydrated || !hostKey) {
    return (
      <ReviewFormShell closeHref={ROUTES.mypage}>
        <div className="flex-1" />
      </ReviewFormShell>
    );
  }

  const summary = getReviewSummary(hostKey);
  const reviews = getReviewsForHost(hostKey);
  const maxStars = 5;
  const maxDistribution = Math.max(...Object.values(summary.distribution), 1);

  const closeActionSheet = () => {
    setSelectedReview(null);
    setShowReplyInput(false);
    setReplyText("");
  };

  const handleReply = () => {
    if (!selectedReview || !replyText.trim()) return;
    replyToReview(selectedReview.id, replyText.trim());
    alert("답글이 등록되었습니다.");
    closeActionSheet();
  };

  const handleBest = () => {
    if (!selectedReview) return;
    const wasBest = bestReviewIds.includes(selectedReview.id);
    const result = toggleBestReview(selectedReview.id);
    if (!result.success) {
      alert(result.message);
      return;
    }
    alert(
      wasBest
        ? "베스트 리뷰 선정이 해제되었습니다."
        : "베스트 리뷰로 선정되었습니다.",
    );
    closeActionSheet();
  };

  const handleSuspend = () => {
    if (!selectedReview) return;
    if (
      !window.confirm("이 리뷰를 임시중지 및 이의제기 처리하시겠습니까?")
    ) {
      return;
    }
    suspendReview(selectedReview.id);
    alert("리뷰가 임시중지 처리되었습니다.");
    closeActionSheet();
  };

  return (
    <ReviewFormShell closeHref={ROUTES.mypage}>
      {/* Section 1: Name */}
      <section className="mb-6" data-section="1">
        <h2 className="text-lg font-extrabold text-primary">
          {summary.hostDisplayName}
        </h2>
      </section>

      {/* Section 2: Score Chart */}
      <section className="mb-6 flex gap-4" data-section="2">
        <div className="flex flex-1 flex-col justify-center gap-1">
          {([5, 4, 3, 2, 1] as const).map((star) => (
            <div key={star} className="flex items-center gap-2 text-[10px]">
              <span className="w-3 text-gray-600">{star}</span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-gray-100">
                <div
                  className="h-full rounded-full bg-primary/80"
                  style={{
                    width: `${(summary.distribution[star] / maxDistribution) * 100}%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
        <div className="text-right">
          <p className="text-3xl font-extrabold text-gray-900">
            {summary.averageRating.toFixed(1)}
          </p>
          <p className="text-lg text-amber-400">
            {"★".repeat(Math.round(summary.averageRating))}
            {"☆".repeat(maxStars - Math.round(summary.averageRating))}
          </p>
          <button
            type="button"
            onClick={() => {}}
            className="text-xs text-gray-500 underline"
          >
            {summary.totalCount} Reviews
          </button>
        </div>
      </section>

      {/* Section 3: Preset Score Chart */}
      <section
        className="mb-6 rounded-xl bg-white p-4 shadow-md"
        data-section="3"
      >
        <div className="flex h-28 items-end justify-around gap-2">
          {(
            [
              ["친절도", summary.categoryScores.kindness],
              ["전문성", summary.categoryScores.professionalism],
              ["현장성", summary.categoryScores.onsite],
            ] as const
          ).map(([label, value]) => (
            <div key={label} className="flex flex-col items-center gap-1">
              <span className="text-xs font-bold text-sky-600">{value}</span>
              <div
                className="w-10 rounded-t-md bg-sky-400"
                style={{ height: `${Math.max(value, 8)}%`, minHeight: "2rem" }}
              />
              <span className="text-[10px] font-semibold text-gray-700">
                {label}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Section 4: Individual Reviews */}
      <section className="space-y-4" data-section="4">
        {reviews.length === 0 ? (
          <p className="py-8 text-center text-sm text-gray-500">
            아직 등록된 리뷰가 없습니다.
          </p>
        ) : (
          reviews.map((review) => (
            <ReviewCard
              key={review.id}
              review={review}
              isBest={bestReviewIds.includes(review.id)}
              isHostMode={isHostMode}
              onSelect={() => isHostMode && setSelectedReview(review)}
            />
          ))
        )}
      </section>

      <AnimatePresence>
        {selectedReview && isHostMode ? (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/40"
              onClick={closeActionSheet}
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 380, damping: 32 }}
              className="fixed bottom-0 left-0 right-0 z-50 mx-auto max-h-[70vh] max-w-lg overflow-y-auto rounded-t-2xl bg-white px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 shadow-2xl"
            >
              <p className="mb-4 text-center text-sm font-bold text-gray-800">
                {selectedReview.participantName}님 리뷰
              </p>

              {showReplyInput ? (
                <div className="mb-4 space-y-2">
                  <textarea
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="답글을 입력하세요"
                    rows={3}
                    className="w-full resize-none rounded-xl bg-gray-100 px-3 py-2 text-sm outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleReply}
                    className="w-full rounded-xl bg-primary py-3 text-sm font-bold text-white"
                  >
                    답글 등록
                  </button>
                </div>
              ) : (
                <ul className="space-y-2">
                  <li>
                    <button
                      type="button"
                      onClick={() => setShowReplyInput(true)}
                      className="w-full rounded-xl bg-gray-100 py-3 text-sm font-semibold text-gray-800"
                    >
                      답글달기
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={handleBest}
                      className="w-full rounded-xl bg-gray-100 py-3 text-sm font-semibold text-gray-800"
                    >
                      베스트 리뷰 선정 ({bestReviewIds.length}/{MAX_BEST_REVIEWS})
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={handleSuspend}
                      className="w-full rounded-xl bg-gray-100 py-3 text-sm font-semibold text-gray-800"
                    >
                      임시중지 및 이의제기
                    </button>
                  </li>
                </ul>
              )}

              <button
                type="button"
                onClick={closeActionSheet}
                className="mt-3 w-full py-2 text-sm text-gray-500"
              >
                닫기
              </button>
            </motion.div>
          </>
        ) : null}
      </AnimatePresence>
    </ReviewFormShell>
  );
}

function ReviewCard({
  review,
  isBest,
  isHostMode,
  onSelect,
}: {
  review: TourReview;
  isBest: boolean;
  isHostMode: boolean;
  onSelect: () => void;
}) {
  const body = [
    ...review.presetReviewTexts,
    review.customMessage,
    review.hostReply ? `동네가이드 답글: ${review.hostReply}` : "",
  ]
    .filter(Boolean)
    .join(" ");

  const content = (
    <>
      {isBest ? (
        <span className="mb-2 inline-block rounded-full bg-amber-200 px-2 py-0.5 text-[10px] font-bold text-amber-800">
          BEST
        </span>
      ) : null}
      <div className="mb-2 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/20 text-[10px] font-bold text-primary">
          Photo
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-gray-900">
            {review.participantName}
          </p>
          <p className="text-xs text-amber-500">
            {"★".repeat(review.starRating)}
            {"☆".repeat(5 - review.starRating)}
            <span className="ml-2 text-gray-400">
              {formatReviewTime(review.createdAt)}
            </span>
          </p>
        </div>
        {isHostMode ? (
          <span className="text-lg text-gray-400">⋮</span>
        ) : null}
      </div>
      <p className="text-xs leading-relaxed text-gray-600">{body}</p>
    </>
  );

  if (isHostMode) {
    return (
      <motion.button
        type="button"
        whileTap={{ scale: 0.99 }}
        onClick={onSelect}
        className={[
          "w-full rounded-xl border p-4 text-left",
          isBest
            ? "border-amber-300 bg-amber-50/50"
            : "border-gray-200 bg-white",
        ].join(" ")}
      >
        {content}
      </motion.button>
    );
  }

  return (
    <article
      className={[
        "w-full rounded-xl border p-4",
        isBest ? "border-amber-300 bg-amber-50/50" : "border-gray-200 bg-white",
      ].join(" ")}
    >
      {content}
    </article>
  );
}
