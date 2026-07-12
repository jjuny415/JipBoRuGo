"use client";

// Page: Layout-9.3 (Owner Dashboard — Schedule)

import { useApplication } from "@/components/providers/ApplicationProvider";
import { AppLink } from "@/components/ui/AppLink";
import {
  groupOwnerSchedulesForDashboard,
  type OwnerScheduleItem,
} from "@/lib/owner-schedule-status";
import { ROUTES } from "@/lib/constants";
import { toPath } from "@/lib/paths";

function OwnerScheduleCard({
  item,
  badge,
  action,
}: {
  item: OwnerScheduleItem;
  badge: string;
  action?: React.ReactNode;
}) {
  return (
    <article className="flex items-stretch gap-0 overflow-hidden rounded-xl border border-primary/15 bg-gradient-to-r from-sky-soft/50 to-white shadow-sm">
      <div className="flex w-[4.75rem] shrink-0 flex-col justify-center border-r border-primary/10 bg-white/60 px-2.5 py-3">
        <p className="text-[11px] font-extrabold leading-snug text-primary line-clamp-4">
          {item.propertyName}
        </p>
      </div>
      <div className="min-w-0 flex-1 space-y-1 px-3 py-3 text-[11px] leading-snug text-gray-800">
        <p className="text-xs font-extrabold text-gray-900">{item.dateLabel}</p>
        <p className="font-bold text-gray-900">{item.timeRange}</p>
        <p className="text-[10px] font-semibold text-gray-600">
          {item.agencyLabel}
          {item.unitSummary ? (
            <>
              <span className="mx-1 text-gray-300" aria-hidden>
                ·
              </span>
              <span className="text-gray-700">{item.unitSummary}</span>
            </>
          ) : null}
        </p>
        {item.listingNote ? (
          <p className="text-[10px] text-gray-400 line-clamp-2">
            &ldquo;{item.listingNote}&rdquo;
          </p>
        ) : null}
      </div>
      <div className="flex w-[76px] shrink-0 flex-col items-center justify-center gap-1.5 border-l border-primary/10 bg-white/40 p-2">
        <span className="rounded-full bg-primary px-2 py-1 text-[9px] font-bold text-white">
          {badge}
        </span>
        {action}
      </div>
    </article>
  );
}

function OwnerScheduleSection({
  title,
  items,
  badge,
  renderAction,
}: {
  title: string;
  items: OwnerScheduleItem[];
  badge: string;
  renderAction?: (item: OwnerScheduleItem) => React.ReactNode;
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
            <li key={item.scheduleId}>
              <OwnerScheduleCard
                item={item}
                badge={badge}
                action={renderAction?.(item)}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function OwnerScheduleDashboardSection() {
  const {
    registeredProperties,
    appliedBookings,
    hasReviewForBooking,
    isHydrated,
  } = useApplication();

  if (!isHydrated) {
    return <div className="flex-1" aria-hidden />;
  }

  const { pending, confirmed, completed } = groupOwnerSchedulesForDashboard(
    registeredProperties,
  );

  const findBookingId = (scheduleId: string) =>
    appliedBookings.find((b) => b.scheduleId === scheduleId)?.id;

  return (
    <div className="pb-4">
      <OwnerScheduleSection
        title={`승인 대기 중 임장 일정 ${pending.length}건`}
        items={pending}
        badge="승인 대기중"
      />
      <OwnerScheduleSection
        title={`다가오는 확정 임장 ${confirmed.length}건`}
        items={confirmed}
        badge="확정"
      />
      <OwnerScheduleSection
        title={`완료된 임장 ${completed.length}건`}
        items={completed}
        badge="완료"
        renderAction={(item) => {
          const bookingId = findBookingId(item.scheduleId);
          if (!bookingId || hasReviewForBooking(bookingId)) {
            return null;
          }
          return (
            <AppLink
              href={toPath(ROUTES.reviewWrite, { bookingId })}
              className="rounded-lg bg-primary px-2 py-1.5 text-[9px] font-bold text-white"
            >
              리뷰 쓰기
            </AppLink>
          );
        }}
      />
    </div>
  );
}
