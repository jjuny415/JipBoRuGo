"use client";

// Page: Layout-7.4 (Host Dashboard — Schedule)

import { useApplication } from "@/components/providers/ApplicationProvider";
import { useModeSwitch } from "@/hooks/useModeSwitch";
import { AppLink } from "@/components/ui/AppLink";
import {
  groupHostSchedulesForDashboard,
  type HostDashboardScheduleItem,
} from "@/lib/host-schedule-status";
import { ROUTES } from "@/lib/constants";
import { toPath } from "@/lib/paths";

function HostDashboardCard({
  item,
  detailHref,
  onOwnerClick,
}: {
  item: HostDashboardScheduleItem;
  detailHref: string;
  onOwnerClick?: () => void;
}) {
  const actionClass =
    "flex min-h-[56px] w-full flex-col items-center justify-center rounded-lg bg-primary px-1 py-2 text-center text-[10px] font-bold leading-tight text-white active:scale-[0.98]";

  return (
    <article className="flex items-stretch gap-2 rounded-xl border border-gray-200 bg-white p-3 shadow-sm">
      <div className="flex w-14 shrink-0 flex-col items-center justify-center rounded-md bg-primary px-1 py-2 text-center text-[10px] font-extrabold leading-tight text-white">
        <span>{item.listingType}</span>
        <span>{item.listingPrice}</span>
      </div>
      <div className="min-w-0 flex-1 space-y-0.5 text-[11px] leading-snug text-gray-800">
        <p className="font-bold text-gray-900">{item.dateLabel}</p>
        <p>{item.timeRange}</p>
        <p className="font-semibold">
          {item.agencyLabel} | {item.unitSummary}
        </p>
        <p className="text-gray-500">{item.listingNote}</p>
      </div>
      <div className="flex w-[72px] shrink-0 items-center justify-center">
        {onOwnerClick ? (
          <button type="button" onClick={onOwnerClick} className={actionClass}>
            상세보기
          </button>
        ) : (
          <AppLink href={detailHref} className={actionClass}>
            상세보기
          </AppLink>
        )}
      </div>
    </article>
  );
}

function HostDashboardSection({
  title,
  items,
  renderCard,
}: {
  title: string;
  items: HostDashboardScheduleItem[];
  renderCard: (item: HostDashboardScheduleItem) => React.ReactNode;
}) {
  return (
    <section className="mb-6">
      <h3 className="mb-3 text-base font-extrabold text-primary">{title}</h3>
      {items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-sky-100 py-6 text-center text-xs text-gray-400">
          일정이 없습니다
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {items.map((item) => (
            <li key={item.scheduleId}>{renderCard(item)}</li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function HostScheduleDashboardSection() {
  const { registeredProperties, isHydrated } = useApplication();
  const { switchAppMode } = useModeSwitch();

  if (!isHydrated) {
    return <div className="flex-1" aria-hidden />;
  }

  const { awaitingHostConfirm, awaitingOwner, upcoming } =
    groupHostSchedulesForDashboard(registeredProperties);

  const confirmHref = (item: HostDashboardScheduleItem) =>
    toPath(ROUTES.hostScheduleConfirm, {
      propertyId: item.propertyId,
      scheduleId: item.scheduleId,
    });

  const upcomingHref = (item: HostDashboardScheduleItem) =>
    toPath(ROUTES.hostDetail, { id: item.propertyId });

  return (
    <div className="pb-4">
      <HostDashboardSection
        title={`일정 확정 대기중 임장 ${awaitingHostConfirm.length}건`}
        items={awaitingHostConfirm}
        renderCard={(item) => (
          <HostDashboardCard item={item} detailHref={confirmHref(item)} />
        )}
      />
      <HostDashboardSection
        title={`집주인 승인 대기중 임장 ${awaitingOwner.length}건`}
        items={awaitingOwner}
        renderCard={(item) => (
          <HostDashboardCard
            item={item}
            detailHref="#"
            onOwnerClick={() => switchAppMode("owner")}
          />
        )}
      />
      <HostDashboardSection
        title={`다가오는 임장 일정 ${upcoming.length}건`}
        items={upcoming}
        renderCard={(item) => (
          <HostDashboardCard item={item} detailHref={upcomingHref(item)} />
        )}
      />
    </div>
  );
}
