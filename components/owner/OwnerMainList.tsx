"use client";

// Page: Layout-9 / Layout-9.1 / Layout-9.2 (Owner Mode — Home)

import { useApplication } from "@/components/providers/ApplicationProvider";
import { useApp } from "@/components/providers/AppProvider";
import { getOwnerPendingApprovals } from "@/lib/owner-schedule-status";

export function OwnerMainList() {
  const { displayName } = useApp();
  const { registeredProperties, approveOwnerSchedule, isHydrated } =
    useApplication();

  if (!isHydrated) {
    return <div className="flex-1" aria-hidden />;
  }

  const pendingApprovals = getOwnerPendingApprovals(registeredProperties);

  if (pendingApprovals.length > 0) {
    const approval = pendingApprovals[0];

    const handleAccept = () => {
      approveOwnerSchedule(approval.propertyId, approval.scheduleId);
      alert("매물 공개가 수락되었습니다!");
    };

    return (
      <div className="flex flex-1 flex-col items-center py-6" data-layout="9.2">
        <p className="mb-8 text-center text-lg font-extrabold leading-snug text-primary">
          {displayName}님! 부동산에서 요청한
          <br />
          매물 공개 여부를 수락해주세요!
        </p>
        <div className="w-full max-w-xs rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-md">
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-primary text-sm font-bold text-white">
            Photo
          </div>
          <p className="mb-6 text-base font-extrabold text-gray-900">
            {approval.agencyLabel}
          </p>
          <button
            type="button"
            onClick={handleAccept}
            className="w-full rounded-xl bg-primary py-3.5 text-sm font-extrabold text-white active:scale-[0.98]"
          >
            매물 공개 수락
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col" data-layout="9.1">
      <div className="flex-1" aria-label="Layout-9 빈 리스트" />
      <section className="rounded-2xl bg-primary px-6 py-10 text-center text-white shadow-sm">
        <p className="text-base font-extrabold leading-relaxed">
          {displayName}님의 매도를 응원합니다!
        </p>
        <p className="mt-3 text-sm font-medium leading-relaxed opacity-95">
          딱 맞는 매수자가 나타날 수 있도록
          <br />
          {displayName}님이 원하는 부분을 말씀해주세요!
        </p>
      </section>
    </div>
  );
}
