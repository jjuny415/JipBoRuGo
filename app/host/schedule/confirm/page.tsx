// Page: Layout-7.3 (Host Mode 2 - Schedule Detail-Confirm)

import { Suspense } from "react";
import { HostScheduleConfirmPage } from "@/components/host/HostScheduleConfirmPage";

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-white" />}>
      <HostScheduleConfirmPage />
    </Suspense>
  );
}
