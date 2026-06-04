// Page: Layout-6.2 (Review — 리뷰 작성)

import { Suspense } from "react";
import { ReviewWritePage } from "@/components/review/ReviewWritePage";

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-white" />}>
      <ReviewWritePage />
    </Suspense>
  );
}
