// Page: Layout-8 (Host-Profile) — 호스트 프로필 표시

import { DEFAULT_ONE_LINE_INTRO } from "@/lib/host-defaults";
import type { HostGuideTemplates, RegisteredProperty } from "@/types/host-property";
import { DEFAULT_HOST_NAME, DEFAULT_PHONE } from "@/lib/constants";

export interface HostDisplayProfile {
  name: string;
  phone: string;
  oneLineNote: string;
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
  const phoneFromTemplate = templates.hostContact?.includes("010")
    ? templates.hostContact
    : DEFAULT_PHONE;

  return {
    name: DEFAULT_HOST_NAME,
    phone: phoneFromTemplate,
    oneLineNote: latestProperty?.oneLineIntro ?? DEFAULT_ONE_LINE_INTRO,
    introduction: latestProperty?.tourMateLabel ?? "-",
    transportationParking: templates.transportationParking || "-",
    meetingPlace: templates.meetingPlace || "-",
    tourCourseGuide: templates.tourCourseGuide || "-",
    precautions: templates.precautions || "-",
  };
}
