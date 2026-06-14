// Page: Layout-9.2~9.3 — 오너 일정 상태

import { buildListingMeta } from "@/lib/host-utils";
import type {
  HostPropertySchedule,
  RegisteredProperty,
} from "@/types/host-property";

export interface OwnerScheduleItem {
  propertyId: string;
  scheduleId: string;
  propertyName: string;
  agencyLabel: string;
  dateLabel: string;
  timeRange: string;
  listingType: string;
  listingPrice: string;
  unitSummary: string;
  listingNote: string;
}

export interface OwnerApprovalItem {
  propertyId: string;
  scheduleId: string;
  agencyLabel: string;
  propertyName: string;
}

function toOwnerItem(
  property: RegisteredProperty,
  schedule: HostPropertySchedule,
): OwnerScheduleItem {
  const listing = buildListingMeta(property);
  return {
    propertyId: property.id,
    scheduleId: schedule.id,
    propertyName: property.name,
    dateLabel: schedule.dateLabel,
    timeRange: schedule.timeRange,
    ...listing,
  };
}

/** Layout-9.2 — 집주인 승인 대기 목록 */
export function getOwnerPendingApprovals(
  properties: RegisteredProperty[],
): OwnerApprovalItem[] {
  const items: OwnerApprovalItem[] = [];

  for (const property of properties) {
    for (const schedule of property.schedules) {
      if (schedule.status !== "host_confirmed") continue;
      const listing = buildListingMeta(property);
      items.push({
        propertyId: property.id,
        scheduleId: schedule.id,
        agencyLabel: listing.agencyLabel,
        propertyName: property.name,
      });
    }
  }

  return items;
}

/** Layout-9.3 — 오너 일정 대시보드 그룹 */
export function groupOwnerSchedulesForDashboard(
  properties: RegisteredProperty[],
) {
  const pending: OwnerScheduleItem[] = [];
  const confirmed: OwnerScheduleItem[] = [];
  const completed: OwnerScheduleItem[] = [];

  for (const property of properties) {
    for (const schedule of property.schedules) {
      const item = toOwnerItem(property, schedule);

      if (schedule.status === "host_confirmed") {
        pending.push(item);
      } else if (schedule.status === "confirmed") {
        confirmed.push(item);
      } else if (schedule.status === "completed") {
        completed.push(item);
      }
    }
  }

  return { pending, confirmed, completed };
}
