// Page: Layout-7.1.2 (Host Mode — List Adding-Time Set)

import { Suspense } from "react";
import { HostAddTimePage } from "@/components/host/add/HostAddTimePage";

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-white" />}>
      <HostAddTimePage />
    </Suspense>
  );
}
