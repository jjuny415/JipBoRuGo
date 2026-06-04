// Page: Layout-6.2 / 6.2.1 — 리뷰 데이터 모델

export interface TourReview {
  id: string;
  hostKey: string;
  hostDisplayName: string;
  scheduleId: string;
  bookingId: string;
  participantName: string;
  starRating: number;
  presetScoreIds: string[];
  presetReviewTexts: string[];
  customMessage: string;
  hostReply?: string;
  isBest: boolean;
  isSuspended: boolean;
  createdAt: string;
}

export interface ReviewSummary {
  hostKey: string;
  hostDisplayName: string;
  averageRating: number;
  totalCount: number;
  distribution: Record<1 | 2 | 3 | 4 | 5, number>;
  categoryScores: {
    kindness: number;
    professionalism: number;
    onsite: number;
  };
  bestReviewIds: string[];
}

export interface ReviewDraft {
  starRating: number;
  presetScoreIds: string[];
  presetReviewTexts: string[];
  customMessage: string;
}
