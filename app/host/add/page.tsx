// Page: Layout-7.1.1 (Host Mode — List Adding)

import { Suspense } from "react";
import { HostAddPage } from "@/components/host/add/HostAddPage";

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-white" />}>
      <HostAddPage />
    </Suspense>
  );
}
