"use client";

// Page: Layout-4.1 — 신청한 투어 목록 (HostTourScheduleCard 통일)

import {
  HostTourScheduleCard,
  HOST_CARD_ACTION_CLASS,
  HOST_CARD_BADGE_MUTED,
} from "@/components/host/HostTourScheduleCard";
import { useApplication } from "@/components/providers/ApplicationProvider";
import { ROUTES } from "@/lib/constants";
import { toPath } from "@/lib/paths";
import {
  popEmptyState,
  popSectionTitle,
  popSticker,
} from "@/lib/pop-ui";

export function AppliedScheduleSection() {
  const { appliedBookings, isBookingTourCompleted, isHydrated } =
    useApplication();

  if (!isHydrated) {
    return <div className="h-24" aria-hidden />;
  }

  const count = appliedBookings.length;

  return (
    <section>
      <div className="mb-3 flex items-center gap-2">
        <h3 className={popSectionTitle}>🎟 내가 신청한 투어</h3>
        <span className={popSticker}>{count}건</span>
      </div>

      {count === 0 ? (
        <p className={popEmptyState}>
          아직 신청한 일정이 없어요.
          <br />
          <span className="text-xs font-medium">
            투어 상세에서 일정을 신청해 보세요.
          </span>
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {appliedBookings.map((booking) => {
            const completed = isBookingTourCompleted(booking.id);
            return (
              <li key={booking.id}>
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
                    <span
                      className={
                        completed
                          ? HOST_CARD_BADGE_MUTED
                          : HOST_CARD_ACTION_CLASS
                      }
                    >
                      {completed ? "완료" : "신청"}
                    </span>
                  }
                />
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
