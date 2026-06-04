// Page: Layout-7.2 (Host Mode 2 - Schedule Detail)

import { Suspense } from "react";
import { HostScheduleDetailPage } from "@/components/host/HostScheduleDetailPage";

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-white" />}>
      <HostScheduleDetailPage />
    </Suspense>
  );
}
