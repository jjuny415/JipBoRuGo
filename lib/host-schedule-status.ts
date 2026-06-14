// Page: Layout-7.4 — 호스트 일정 대시보드 상태

import { buildListingMeta } from "@/lib/host-utils";
import type {
  HostPropertySchedule,
  RegisteredProperty,
} from "@/types/host-property";

export interface HostDashboardScheduleItem {
  propertyId: string;
  scheduleId: string;
  dateLabel: string;
  timeRange: string;
  listingType: string;
  listingPrice: string;
  agencyLabel: string;
  unitSummary: string;
  listingNote: string;
}

function toDashboardItem(
  property: RegisteredProperty,
  schedule: HostPropertySchedule,
): HostDashboardScheduleItem {
  const listing = buildListingMeta(property);
  return {
    propertyId: property.id,
    scheduleId: schedule.id,
    dateLabel: schedule.dateLabel,
    timeRange: schedule.timeRange,
    ...listing,
  };
}

/** Layout-7.4 — 호스트·집주인 승인 단계별 일정 그룹 */
export function groupHostSchedulesForDashboard(
  properties: RegisteredProperty[],
) {
  const awaitingHostConfirm: HostDashboardScheduleItem[] = [];
  const awaitingOwner: HostDashboardScheduleItem[] = [];
  const upcoming: HostDashboardScheduleItem[] = [];

  for (const property of properties) {
    for (const schedule of property.schedules) {
      if (schedule.status === "completed") continue;

      const item = toDashboardItem(property, schedule);

      if (schedule.status === "pending" && schedule.enrolledCount > 0) {
        awaitingHostConfirm.push(item);
      } else if (schedule.status === "host_confirmed") {
        awaitingOwner.push(item);
      } else if (schedule.status === "confirmed") {
        upcoming.push(item);
      }
    }
  }

  return { awaitingHostConfirm, awaitingOwner, upcoming };
}
