"use client";

// Page: Layout-7.3 레거시 — /mypage/tour 로 이전 (역할 분리 없음)

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ROUTES } from "@/lib/constants";
import { toPath } from "@/lib/paths";

function RedirectContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const propertyId = searchParams.get("propertyId");
  const scheduleId = searchParams.get("scheduleId");

  useEffect(() => {
    router.replace(
      toPath(ROUTES.tourScheduleDetail, {
        propertyId: propertyId ?? undefined,
        scheduleId: scheduleId ?? undefined,
      }),
    );
  }, [router, propertyId, scheduleId]);

  return <div className="min-h-dvh bg-background" aria-hidden />;
}

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-background" aria-hidden />}>
      <RedirectContent />
    </Suspense>
  );
}
