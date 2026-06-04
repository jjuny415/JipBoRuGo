// Page: Layout-6.2 — 리뷰 프리셋 문구

export const STAR_LABELS: Record<number, string> = {
  1: "1점 (별로예요)",
  2: "2점 (아쉬워요)",
  3: "3점 (보통이에요)",
  4: "4점 (좋아요)",
  5: "5점 (최고예요)",
};

export const PRESET_SCORE_TAGS = [
  {
    id: "kindness",
    label: "친절한 서비스! 동행 간에 불편하지 않게 친절하셨어요!",
    category: "kindness" as const,
  },
  {
    id: "expertise",
    label:
      "동네 전문가! 서칭으로는 알기 어려운 깨알 정보를 공유해줘요!",
    category: "professionalism" as const,
  },
  {
    id: "trust",
    label:
      "신뢰할 수 있는 전문가. 법적 지식이 뛰어나고 거래와 계약에 대한 리스크 관리가 뛰어나세요",
    category: "professionalism" as const,
  },
];

export const PRESET_REVIEW_ITEMS = [
  "참여자들이 편안하게 둘러볼 수 있도록 동선을 배려해 주시는 매너가 돋보였습니다.",
  "질문 하나하나에 전문적이고 진솔하게 답변해 주셔서 큰 도움이 되었습니다",
  "시간 약속을 칼같이 지켜주시고 투어 동선도 안전하게 리드해 주셔서 신뢰감이 200% 생겼습니다.",
];

export const MAX_BEST_REVIEWS = 3;

export function createDefaultReviewDraft() {
  return {
    starRating: 5,
    presetScoreIds: [] as string[],
    presetReviewTexts: [...PRESET_REVIEW_ITEMS],
    customMessage: "",
  };
}
