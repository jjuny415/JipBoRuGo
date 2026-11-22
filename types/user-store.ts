// Page: Layout-1~9 — 사용자 ID(provider:uid)별 로컬 데이터 묶음

import type { ParticipantProfile } from "@/types/application";
import type {
  HostGuideTemplates,
  HostRegistrationDraft,
} from "@/types/host-property";
import type { AppMode, UserInfo } from "@/types/user";

/** `getAuthUserKey` — `${provider}:${uid}` */
export type UserKey = string;

export interface UserScopedData {
  version: 1;
  userInfo: UserInfo | null;
  profile: ParticipantProfile;
  appMode: AppMode;
  profilePhotoUrl: string | null;
  householdSurveyCompleted: boolean;
  applicationSurveyCompleted: boolean;
  guestHiddenPropertyIds: string[];
  hostGuideTemplates: HostGuideTemplates;
  hostRegistrationDraft: HostRegistrationDraft | null;
  selectedScheduleId: string | null;
  activePropertyId: string | null;
}
