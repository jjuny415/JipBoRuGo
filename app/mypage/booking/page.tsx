"use client";

// Page: Layout-4.2 레거시 — /mypage/tour 로 이전

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { ROUTES } from "@/lib/constants";
import { toPath } from "@/lib/paths";

function RedirectContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get("id");

  useEffect(() => {
    router.replace(
      toPath(ROUTES.tourScheduleDetail, id ? { bookingId: id } : undefined),
    );
  }, [router, id]);

  return <div className="min-h-dvh bg-background" aria-hidden />;
}

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-background" aria-hidden />}>
      <RedirectContent />
    </Suspense>
  );
}
