"use client";

// Page: Layout-4.1 (Dashboard — Schedule) — 신청한 투어

import {
  HostTourScheduleCard,
  HOST_CARD_ACTION_CLASS,
  HOST_CARD_BADGE_MUTED,
} from "@/components/host/HostTourScheduleCard";
import { useApplication } from "@/components/providers/ApplicationProvider";
import { groupBookingsByStatus } from "@/lib/booking-status";
import { ROUTES } from "@/lib/constants";
import { toPath } from "@/lib/paths";
import {
  popEmptyState,
  popSectionTitle,
  popSticker,
} from "@/lib/pop-ui";
import type { AppliedBooking } from "@/types/schedule";

function ScheduleStatusCard({
  booking,
  statusLabel,
  muted,
}: {
  booking: AppliedBooking;
  statusLabel: string;
  muted?: boolean;
}) {
  return (
    <HostTourScheduleCard
      propertyName={booking.apartmentName || "단지명 없음"}
      dateLabel={booking.dateLabel}
      timeRange={booking.timeRange}
      tourNote={booking.listingNote}
      href={toPath(ROUTES.tourScheduleDetail, {
        bookingId: booking.id,
        propertyId: booking.propertyId,
        scheduleId: booking.scheduleId,
      })}
      action={
        <span className={muted ? HOST_CARD_BADGE_MUTED : HOST_CARD_ACTION_CLASS}>
          {statusLabel}
        </span>
      }
    />
  );
}

function ScheduleSectionBlock({
  title,
  bookings,
  statusLabel,
  muted,
}: {
  title: string;
  bookings: AppliedBooking[];
  statusLabel: string;
  muted?: boolean;
}) {
  return (
    <section className="mb-6">
      <div className="mb-3 flex items-center gap-2">
        <h3 className={popSectionTitle}>{title}</h3>
        <span className={popSticker}>{bookings.length}건</span>
      </div>
      {bookings.length === 0 ? (
        <p className={popEmptyState}>일정이 없습니다</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {bookings.map((booking) => (
            <li key={booking.id}>
              <ScheduleStatusCard
                booking={booking}
                statusLabel={statusLabel}
                muted={muted}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function ScheduleDashboardSection() {
  const { appliedBookings, registeredProperties, isHydrated } =
    useApplication();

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
        title="🎟 승인 대기 중 투어"
        bookings={pending}
        statusLabel="대기"
      />
      <ScheduleSectionBlock
        title="✨ 다가오는 확정 투어"
        bookings={confirmed}
        statusLabel="확정"
      />
      <ScheduleSectionBlock
        title="🏁 완료된 투어"
        bookings={completed}
        statusLabel="완료"
        muted
      />
    </div>
  );
}
