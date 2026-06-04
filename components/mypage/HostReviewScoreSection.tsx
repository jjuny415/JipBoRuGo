"use client";

// Page: Layout-8 (Host Mode 3 - My Page)

import { useApplication } from "@/components/providers/ApplicationProvider";
import { AppLink } from "@/components/ui/AppLink";
import { STAR_LABELS } from "@/lib/review-presets";
import { ROUTES } from "@/lib/constants";
import { toPath } from "@/lib/paths";

export function HostReviewScoreSection() {
  const { getPrimaryHostKey, getReviewSummary, isHydrated } = useApplication();
  const hostKey = getPrimaryHostKey();

  if (!isHydrated || !hostKey) return null;

  const summary = getReviewSummary(hostKey);
  const displayRating = summary.totalCount > 0 ? summary.averageRating : 5;
  const roundedStars = Math.min(
    5,
    Math.max(1, Math.round(displayRating)),
  ) as 1 | 2 | 3 | 4 | 5;
  const reviewListHref = toPath(ROUTES.reviewList, { hostKey });

  return (
    <section className="mb-8">
      <h3 className="mb-3 text-base font-extrabold text-primary">
        나의 임장 멘토 점수
      </h3>

      <AppLink href={reviewListHref} className="block rounded-xl bg-white py-2">
        <div className="mb-2 flex justify-center gap-1 text-3xl text-primary">
          {[1, 2, 3, 4, 5].map((star) => (
            <span key={star}>{star <= roundedStars ? "★" : "☆"}</span>
          ))}
        </div>
        <p className="text-center text-sm font-semibold text-primary">
          {summary.totalCount > 0
            ? `${displayRating.toFixed(1)}점 (${STAR_LABELS[roundedStars].replace(/^\d+점 /, "")})`
            : STAR_LABELS[5]}
        </p>
        <p className="mt-1 text-center text-xs text-gray-500 underline">
          {summary.totalCount} Reviews · 상세 보기
        </p>
      </AppLink>

      <AppLink
        href={reviewListHref}
        className="mt-4 flex w-full items-center justify-center rounded-xl bg-primary py-3.5 text-sm font-extrabold text-white"
      >
        리뷰 답글 달기
      </AppLink>
    </section>
  );
}
