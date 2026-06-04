// Page: Layout-6.2.1 (Review — 리뷰 집계)

import { Suspense } from "react";
import { ReviewListPage } from "@/components/review/ReviewListPage";

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-white" />}>
      <ReviewListPage />
    </Suspense>
  );
}
