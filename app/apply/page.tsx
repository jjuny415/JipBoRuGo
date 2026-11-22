"use client";

// Page: Layout-5 — 약관 삭제. 티켓 발급(5.2)로 직행

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/lib/constants";

export default function Page() {
  const router = useRouter();

  useEffect(() => {
    router.replace(ROUTES.applyPayment);
  }, [router]);

  return <div className="min-h-dvh bg-white" aria-hidden />;
}
