// Page: Layout-8 (Host My Page) — 호스트 프로필 표시

import type { HostGuideTemplates } from "@/types/host-property";
import type { RegisteredProperty } from "@/types/host-property";
import { DEFAULT_HOST_NAME, DEFAULT_PHONE } from "@/lib/constants";

export interface HostDisplayProfile {
  name: string;
  phone: string;
  introduction: string;
  transportationParking: string;
  meetingPlace: string;
  tourCourseGuide: string;
  precautions: string;
}

export function buildHostDisplayProfile(
  templates: HostGuideTemplates,
  properties: RegisteredProperty[],
): HostDisplayProfile {
  const latestProperty = properties[properties.length - 1];

  return {
    name: DEFAULT_HOST_NAME,
    phone: templates.hostContact || DEFAULT_PHONE,
    introduction: latestProperty?.tourMateLabel ?? "-",
    transportationParking: templates.transportationParking || "-",
    meetingPlace: templates.meetingPlace || "-",
    tourCourseGuide: templates.tourCourseGuide || "-",
    precautions: templates.precautions || "-",
  };
}
