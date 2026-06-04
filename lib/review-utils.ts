// Page: Layout-6.2.1 — 리뷰 집계 유틸

import { PRESET_SCORE_TAGS } from "@/lib/review-presets";
import type { ReviewSummary, TourReview } from "@/types/review";

export function getHostKeysFromProperties(propertyIds: string[]) {
  return propertyIds;
}

export function sortReviewsForDisplay(
  reviews: TourReview[],
  bestReviewIds: string[],
): TourReview[] {
  const visible = reviews.filter((r) => !r.isSuspended);
  const bestSet = new Set(bestReviewIds);

  return [...visible].sort((a, b) => {
    const aBest = bestSet.has(a.id) ? 1 : 0;
    const bBest = bestSet.has(b.id) ? 1 : 0;
    if (aBest !== bBest) return bBest - aBest;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
}

export function buildReviewSummary(
  hostKey: string,
  hostDisplayName: string,
  reviews: TourReview[],
  bestReviewIds: string[],
): ReviewSummary {
  const active = reviews.filter(
    (r) => r.hostKey === hostKey && !r.isSuspended,
  );

  const distribution: ReviewSummary["distribution"] = {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
  };

  let kindness = 0;
  let professionalism = 0;
  let onsite = 0;

  active.forEach((review) => {
    const star = Math.min(5, Math.max(1, review.starRating)) as
      | 1
      | 2
      | 3
      | 4
      | 5;
    distribution[star] += 1;

    review.presetScoreIds.forEach((id) => {
      const tag = PRESET_SCORE_TAGS.find((t) => t.id === id);
      if (!tag) return;
      if (tag.category === "kindness") kindness += 1;
      if (tag.category === "professionalism") professionalism += 1;
    });

    onsite += review.presetReviewTexts.length;
  });

  const totalCount = active.length;
  const averageRating =
    totalCount === 0
      ? 0
      : active.reduce((sum, r) => sum + r.starRating, 0) / totalCount;

  const categoryTotal = Math.max(kindness + professionalism + onsite, 1);

  return {
    hostKey,
    hostDisplayName,
    averageRating: Math.round(averageRating * 10) / 10,
    totalCount,
    distribution,
    categoryScores: {
      kindness: Math.round((kindness / categoryTotal) * 100),
      professionalism: Math.round((professionalism / categoryTotal) * 100),
      onsite: Math.round((onsite / categoryTotal) * 100),
    },
    bestReviewIds: bestReviewIds.filter((id) =>
      active.some((r) => r.id === id),
    ),
  };
}

export function formatReviewTime(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${Math.max(mins, 1)} mins ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} hours ago`;
  const days = Math.floor(hours / 24);
  return `${days} days ago`;
}
