// Page: Layout-4.1 — 게스트 일정 대시보드 상태

import type { AppliedBooking, GuestBookingStatus } from "@/types/schedule";
import type { RegisteredProperty } from "@/types/host-property";

export function getGuestBookingStatus(
  booking: AppliedBooking,
  properties: RegisteredProperty[],
): GuestBookingStatus {
  const property = properties.find((p) => p.id === booking.propertyId);
  const schedule = property?.schedules.find((s) => s.id === booking.scheduleId);

  if (!schedule) return "pending";

  if (schedule.status === "completed") return "completed";
  if (schedule.status === "confirmed") return "confirmed";
  return "pending";
}

export function groupBookingsByStatus(
  bookings: AppliedBooking[],
  properties: RegisteredProperty[],
) {
  const pending: AppliedBooking[] = [];
  const confirmed: AppliedBooking[] = [];
  const completed: AppliedBooking[] = [];

  for (const booking of bookings) {
    const status = getGuestBookingStatus(booking, properties);
    if (status === "completed") completed.push(booking);
    else if (status === "confirmed") confirmed.push(booking);
    else pending.push(booking);
  }

  return { pending, confirmed, completed };
}
