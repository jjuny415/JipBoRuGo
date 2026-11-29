// Page: Layout-5·7 — 기기에만 두는 값: 작성 중인 투어 초안, 신청하려고 고른 일정

import {
  DEFAULT_ONE_LINE_INTRO,
  sanitizeMeetingPlace,
  sanitizeOneLineIntro,
} from "@/lib/host-defaults";
import { STORAGE_KEYS } from "@/lib/constants";
import type { HostRegistrationDraft } from "@/types/host-property";
import type { UserProfileDoc } from "@/lib/user-db";
import { normalizeHostGuideTemplates, normalizeUserInfo } from "@/lib/user-db";

export interface LocalUserState {
  hostRegistrationDraft: HostRegistrationDraft | null;
  selectedScheduleId: string | null;
}

const EMPTY: LocalUserState = {
  hostRegistrationDraft: null,
  selectedScheduleId: null,
};

function isBrowser() {
  return typeof window !== "undefined";
}

function keyFor(userKey: string) {
  return `${STORAGE_KEYS.userStorePrefix}${userKey}`;
}

function readRaw(userKey: string): Record<string, unknown> | null {
  if (!isBrowser() || !userKey) return null;
  try {
    const raw = localStorage.getItem(keyFor(userKey));
    return raw ? (JSON.parse(raw) as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

function normalizeDraft(raw: unknown): HostRegistrationDraft | null {
  if (!raw || typeof raw !== "object") return null;
  const draft = raw as HostRegistrationDraft;
  return {
    ...draft,
    oneLineIntro: sanitizeOneLineIntro(draft.oneLineIntro ?? DEFAULT_ONE_LINE_INTRO),
    tourDescription: draft.tourDescription ?? "",
    guideDetail: {
      ...draft.guideDetail,
      meetingPlace: sanitizeMeetingPlace(draft.guideDetail?.meetingPlace ?? ""),
    },
  };
}

export function loadLocalUserState(userKey: string): LocalUserState {
  const raw = readRaw(userKey);
  if (!raw) return { ...EMPTY };
  return {
    hostRegistrationDraft: normalizeDraft(raw.hostRegistrationDraft),
    selectedScheduleId:
      typeof raw.selectedScheduleId === "string" ? raw.selectedScheduleId : null,
  };
}

export function patchLocalUserState(
  userKey: string,
  patch: Partial<LocalUserState>,
): void {
  if (!isBrowser() || !userKey) return;
  const next = { ...loadLocalUserState(userKey), ...patch };
  localStorage.setItem(keyFor(userKey), JSON.stringify(next));
}

/**
 * 예전 구조에서 기기에만 저장됐던 프로필(이름·전화·동의·사진·템플릿)을 꺼낸다.
 * 클라우드로 옮긴 뒤 dropLegacyProfileFields로 기기에서 지운다.
 */
export function readLegacyProfile(userKey: string): Partial<UserProfileDoc> | null {
  const raw = readRaw(userKey);
  if (!raw) return null;
  const legacy: Partial<UserProfileDoc> = {};
  const userInfo = normalizeUserInfo(raw.userInfo as never);
  if (userInfo) legacy.userInfo = userInfo;
  if (typeof raw.profilePhotoUrl === "string" && raw.profilePhotoUrl) {
    legacy.profilePhotoUrl = raw.profilePhotoUrl;
  }
  if (raw.hostGuideTemplates && typeof raw.hostGuideTemplates === "object") {
    legacy.hostGuideTemplates = normalizeHostGuideTemplates(
      raw.hostGuideTemplates as never,
    );
  }
  return Object.keys(legacy).length > 0 ? legacy : null;
}

export function dropLegacyProfileFields(userKey: string): void {
  if (!readRaw(userKey)) return;
  patchLocalUserState(userKey, {});
}

/** 예전 구조의 기기 저장 칸 — 데이터 원본이 Firestore로 옮겨져 더 이상 쓰지 않는다 */
const LEGACY_KEYS = [
  "properties",
  "hostMode",
  "appMode",
  "userInfo",
  "profile",
  "schedules",
  "bookings",
  "selectedSchedule",
  "registeredProperties",
  "hostGuideTemplates",
  "hostRegistrationDraft",
  "activePropertyId",
  "profilePhoto",
  "householdSurveyCompleted",
  "applicationSurveyCompleted",
  "guestHiddenProperties",
] as const satisfies readonly (keyof typeof STORAGE_KEYS)[];

export function removeLegacyStorage(): void {
  if (!isBrowser()) return;
  for (const name of LEGACY_KEYS) {
    try {
      localStorage.removeItem(STORAGE_KEYS[name]);
    } catch {
      // ignore
    }
  }
}
