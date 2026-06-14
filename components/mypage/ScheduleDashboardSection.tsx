"use client";

// Page: Layout-4.1 (Dashboard — Schedule)

import { useApplication } from "@/components/providers/ApplicationProvider";
import { AppLink } from "@/components/ui/AppLink";
import { groupBookingsByStatus } from "@/lib/booking-status";
import { ROUTES } from "@/lib/constants";
import { toPath } from "@/lib/paths";
import type { AppliedBooking } from "@/types/schedule";

function ScheduleStatusCard({
  booking,
  statusLabel,
  action,
}: {
  booking: AppliedBooking;
  statusLabel: string;
  action?: React.ReactNode;
}) {
  return (
    <article className="flex items-stretch gap-2 rounded-xl border border-gray-200 bg-white p-3 shadow-sm">
      <div className="flex w-14 shrink-0 flex-col items-center justify-center rounded-md bg-primary px-1 py-2 text-center text-[10px] font-extrabold leading-tight text-white">
        <span>{booking.listingType}</span>
        <span>{booking.listingPrice}</span>
      </div>
      <div className="min-w-0 flex-1 space-y-0.5 text-[11px] leading-snug text-gray-800">
        <p className="font-bold text-gray-900">{booking.dateLabel}</p>
        <p>{booking.timeRange}</p>
        <p className="font-semibold">{booking.apartmentName}</p>
        <p className="text-gray-500">
          {booking.agencyLabel} | {booking.unitSummary}
        </p>
      </div>
      <div className="flex w-[72px] shrink-0 flex-col items-center justify-center gap-1">
        <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[9px] font-bold text-primary">
          {statusLabel}
        </span>
        {action}
      </div>
    </article>
  );
}

function ScheduleSectionBlock({
  title,
  bookings,
  statusLabel,
  renderAction,
}: {
  title: string;
  bookings: AppliedBooking[];
  statusLabel: string;
  renderAction?: (booking: AppliedBooking) => React.ReactNode;
}) {
  return (
    <section className="mb-6">
      <h3 className="mb-3 text-base font-extrabold text-primary">{title}</h3>
      {bookings.length === 0 ? (
        <p className="rounded-xl border border-dashed border-sky-100 py-6 text-center text-xs text-gray-400">
          일정이 없습니다
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {bookings.map((booking) => (
            <li key={booking.id}>
              <ScheduleStatusCard
                booking={booking}
                statusLabel={statusLabel}
                action={renderAction?.(booking)}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function ScheduleDashboardSection() {
  const {
    appliedBookings,
    registeredProperties,
    hasReviewForBooking,
    isHydrated,
  } = useApplication();

  if (!isHydrated) {
    return <div className="flex-1" aria-hidden />;
  }

  const { pending, confirmed, completed } = groupBookingsByStatus(
    appliedBookings,
    registeredProperties,
  );

  return (
    <div className="pb-4">
      <ScheduleSectionBlock
        title="승인 대기 중 임장 일정"
        bookings={pending}
        statusLabel="승인 대기중"
      />
      <ScheduleSectionBlock
        title="다가오는 확정 임장"
        bookings={confirmed}
        statusLabel="확정"
      />
      <ScheduleSectionBlock
        title="완료된 임장"
        bookings={completed}
        statusLabel="완료"
        renderAction={(booking) =>
          !hasReviewForBooking(booking.id) ? (
            <AppLink
              href={toPath(ROUTES.reviewWrite, { bookingId: booking.id })}
              className="rounded-lg bg-primary px-2 py-1.5 text-[9px] font-bold text-white"
            >
              리뷰 쓰기
            </AppLink>
          ) : (
            <AppLink
              href={toPath(ROUTES.reviewList, { hostKey: booking.propertyId })}
              className="text-[9px] font-bold text-primary underline"
            >
              리뷰 보기
            </AppLink>
          )
        }
      />
    </div>
  );
}
