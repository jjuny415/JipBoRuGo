// Page: Layout-7.4 — 호스트 일정 대시보드 상태

import { buildListingMeta } from "@/lib/host-utils";
import {
  resolveTourCardPhase,
  type TourCardPhase,
} from "@/lib/tour-card";
import type {
  HostPropertySchedule,
  RegisteredProperty,
} from "@/types/host-property";

export interface HostDashboardScheduleItem {
  propertyId: string;
  propertyName: string;
  scheduleId: string;
  creatorId: string;
  creatorName: string;
  dateLabel: string;
  timeRange: string;
  enrolledCount: number;
  capacity: number;
  tourCardPhase: TourCardPhase;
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
    propertyName: property.name,
    scheduleId: schedule.id,
    creatorId: property.creatorId,
    creatorName: property.creatorName,
    dateLabel: schedule.dateLabel,
    timeRange: schedule.timeRange,
    enrolledCount: schedule.enrolledCount,
    capacity: schedule.capacity,
    tourCardPhase: resolveTourCardPhase(schedule),
    ...listing,
  };
}

export interface HostTourCardGroups {
  created: HostDashboardScheduleItem[];
  hasApplicants: HostDashboardScheduleItem[];
  approved: HostDashboardScheduleItem[];
  completed: HostDashboardScheduleItem[];
}

/** Layout-7.4 — 생성자별 투어 카드 4단계 그룹 */
export function groupHostTourCardsByPhase(
  properties: RegisteredProperty[],
  creatorId: string | null,
): HostTourCardGroups {
  const groups: HostTourCardGroups = {
    created: [],
    hasApplicants: [],
    approved: [],
    completed: [],
  };

  if (!creatorId) return groups;

  for (const property of properties) {
    if (property.creatorId !== creatorId) continue;

    for (const schedule of property.schedules) {
      const item = toDashboardItem(property, schedule);
      switch (item.tourCardPhase) {
        case "created":
          groups.created.push(item);
          break;
        case "has_applicants":
          groups.hasApplicants.push(item);
          break;
        case "approved":
          groups.approved.push(item);
          break;
        case "completed":
          groups.completed.push(item);
          break;
      }
    }
  }

  return groups;
}

/** @deprecated groupHostTourCardsByPhase 사용 */
export function groupHostSchedulesForDashboard(
  properties: RegisteredProperty[],
) {
  const all = properties.flatMap((property) =>
    property.schedules
      .filter((s) => s.status !== "completed")
      .map((schedule) => toDashboardItem(property, schedule)),
  );
  return {
    posted: all.filter((i) => i.tourCardPhase === "created"),
    awaitingApproval: all.filter((i) => i.tourCardPhase === "has_applicants"),
    approved: all.filter((i) => i.tourCardPhase === "approved"),
  };
}
