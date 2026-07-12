// Page: Layout-3~6 — localStorage 유틸

import type { ParticipantProfile } from "@/types/application";
import type { Property } from "@/types/property";
import type { AppMode, UserInfo } from "@/types/user";
import type { AuthUser } from "@/types/auth";
import type { AppliedBooking, TourSchedule } from "@/types/schedule";
import type {
  HostGuideTemplates,
  HostRegistrationDraft,
  RegisteredProperty,
} from "@/types/host-property";
import type { TourReview } from "@/types/review";
import { BLANK_PROFILE } from "@/types/application";
import { createApplicationId } from "@/lib/application-booking";
import { DEFAULT_HOST_GUIDE, DEFAULT_ONE_LINE_INTRO, sanitizeMeetingPlace, sanitizeOneLineIntro } from "@/lib/host-defaults";
import { INITIAL_SCHEDULES } from "@/lib/schedule-sample";
import { STORAGE_KEYS } from "@/lib/constants";

function isBrowser() {
  return typeof window !== "undefined";
}

export function loadProperties(): Property[] {
  if (!isBrowser()) return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.properties);
    if (!raw) return [];
    return JSON.parse(raw) as Property[];
  } catch {
    return [];
  }
}

export function saveProperties(properties: Property[]) {
  if (!isBrowser()) return;
  localStorage.setItem(STORAGE_KEYS.properties, JSON.stringify(properties));
}

export function loadUserInfo(): UserInfo | null {
  if (!isBrowser()) return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.userInfo);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<UserInfo>;
    if (!parsed.name) return null;
    const role: AppMode =
      parsed.role === "host" || parsed.role === "owner" ? parsed.role : "guest";
    return {
      name: parsed.name,
      role,
      phone: parsed.phone ?? "",
    };
  } catch {
    return null;
  }
}

export function saveUserInfo(info: UserInfo) {
  if (!isBrowser()) return;
  localStorage.setItem(STORAGE_KEYS.userInfo, JSON.stringify(info));
}

export function loadAuthUser(): AuthUser | null {
  if (!isBrowser()) return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.authUser);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AuthUser>;
    if (!parsed.uid || !parsed.provider) return null;
    return {
      uid: parsed.uid,
      provider: parsed.provider,
      name: parsed.name ?? "",
      email: parsed.email ?? "",
      photoURL: parsed.photoURL ?? "",
    };
  } catch {
    return null;
  }
}

export function saveAuthUser(user: AuthUser) {
  if (!isBrowser()) return;
  localStorage.setItem(STORAGE_KEYS.authUser, JSON.stringify(user));
}

export function clearAuthUser() {
  if (!isBrowser()) return;
  localStorage.removeItem(STORAGE_KEYS.authUser);
}

export function clearUserInfo() {
  if (!isBrowser()) return;
  localStorage.removeItem(STORAGE_KEYS.userInfo);
}

export function loadAppMode(): AppMode {
  if (!isBrowser()) return "guest";
  const stored = localStorage.getItem(STORAGE_KEYS.appMode);
  if (stored === "guest" || stored === "host" || stored === "owner") {
    return stored;
  }
  if (localStorage.getItem(STORAGE_KEYS.hostMode) === "true") {
    return "host";
  }
  return "guest";
}

export function saveAppMode(mode: AppMode) {
  if (!isBrowser()) return;
  localStorage.setItem(STORAGE_KEYS.appMode, mode);
  localStorage.setItem(STORAGE_KEYS.hostMode, String(mode === "host"));
}

export function loadHostMode(): boolean {
  return loadAppMode() === "host";
}

export function saveHostMode(isHostMode: boolean) {
  saveAppMode(isHostMode ? "host" : "guest");
}

export function loadProfile(): ParticipantProfile {
  if (!isBrowser()) return { ...BLANK_PROFILE };
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.profile);
    if (!raw) return { ...BLANK_PROFILE };
    return { ...BLANK_PROFILE, ...JSON.parse(raw) } as ParticipantProfile;
  } catch {
    return { ...BLANK_PROFILE };
  }
}

export function saveProfile(profile: ParticipantProfile) {
  if (!isBrowser()) return;
  localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile));
}

export function loadSchedules(): TourSchedule[] {
  if (!isBrowser()) return INITIAL_SCHEDULES.map((s) => ({ ...s }));
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.schedules);
    if (!raw) return INITIAL_SCHEDULES.map((s) => ({ ...s }));
    return JSON.parse(raw) as TourSchedule[];
  } catch {
    return INITIAL_SCHEDULES.map((s) => ({ ...s }));
  }
}

export function saveSchedules(schedules: TourSchedule[]) {
  if (!isBrowser()) return;
  localStorage.setItem(STORAGE_KEYS.schedules, JSON.stringify(schedules));
}

export function loadBookings(): AppliedBooking[] {
  if (!isBrowser()) return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.bookings);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as AppliedBooking[];
    return parsed.map((b, index) => ({
      ...b,
      id: b.id ?? createApplicationId(),
      applicantId: b.applicantId ?? `legacy-applicant-${index}`,
      propertyId: b.propertyId ?? "",
      participantName: b.participantName ?? "OOO",
      participantPhone: b.participantPhone ?? "-",
      participantProfile: {
        ...BLANK_PROFILE,
        ...b.participantProfile,
      },
      status: "applied" as const,
      listingType: b.listingType ?? "매매",
      listingPrice: b.listingPrice ?? "23억",
      agencyLabel: b.agencyLabel ?? "-",
      unitSummary: b.unitSummary ?? "-",
      listingNote: b.listingNote ?? "-",
      teamId: b.teamId ?? `team-${index % 4}`,
    }));
  } catch {
    return [];
  }
}

export function saveBookings(bookings: AppliedBooking[]) {
  if (!isBrowser()) return;
  localStorage.setItem(STORAGE_KEYS.bookings, JSON.stringify(bookings));
}

export function loadSelectedScheduleId(): string | null {
  if (!isBrowser()) return null;
  return localStorage.getItem(STORAGE_KEYS.selectedSchedule);
}

export function saveSelectedScheduleId(scheduleId: string | null) {
  if (!isBrowser()) return;
  if (scheduleId) {
    localStorage.setItem(STORAGE_KEYS.selectedSchedule, scheduleId);
  } else {
    localStorage.removeItem(STORAGE_KEYS.selectedSchedule);
  }
}

export function loadRegisteredProperties(): RegisteredProperty[] {
  if (!isBrowser()) return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.registeredProperties);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as RegisteredProperty[];
    return parsed.map((p) => ({
      ...p,
      oneLineIntro: p.oneLineIntro ?? DEFAULT_ONE_LINE_INTRO,
      kaptCode: p.kaptCode ?? "",
      subwayStation: p.subwayStation ?? "",
      useApprovalDate: p.useApprovalDate ?? "",
      tourComponents: p.tourComponents ?? [],
      creatorId: p.creatorId ?? "",
      creatorName: p.creatorName ?? "",
    }));
  } catch {
    return [];
  }
}

export function saveRegisteredProperties(properties: RegisteredProperty[]) {
  if (!isBrowser()) return;
  localStorage.setItem(
    STORAGE_KEYS.registeredProperties,
    JSON.stringify(properties),
  );
}

export function loadHostGuideTemplates(): HostGuideTemplates {
  if (!isBrowser()) return { ...DEFAULT_HOST_GUIDE };
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.hostGuideTemplates);
    if (!raw) return { ...DEFAULT_HOST_GUIDE };
    const merged = { ...DEFAULT_HOST_GUIDE, ...JSON.parse(raw) } as HostGuideTemplates;
    return {
      ...merged,
      meetingPlace: sanitizeMeetingPlace(merged.meetingPlace),
    };
  } catch {
    return { ...DEFAULT_HOST_GUIDE };
  }
}

export function saveHostGuideTemplates(templates: HostGuideTemplates) {
  if (!isBrowser()) return;
  localStorage.setItem(
    STORAGE_KEYS.hostGuideTemplates,
    JSON.stringify(templates),
  );
}

export function loadHostRegistrationDraft(): HostRegistrationDraft | null {
  if (!isBrowser()) return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.hostRegistrationDraft);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as HostRegistrationDraft;
    return {
      ...parsed,
      oneLineIntro: sanitizeOneLineIntro(parsed.oneLineIntro ?? DEFAULT_ONE_LINE_INTRO),
      guideDetail: {
        ...parsed.guideDetail,
        meetingPlace: sanitizeMeetingPlace(parsed.guideDetail?.meetingPlace ?? ""),
      },
    };
  } catch {
    return null;
  }
}

export function saveHostRegistrationDraft(draft: HostRegistrationDraft | null) {
  if (!isBrowser()) return;
  if (draft) {
    localStorage.setItem(
      STORAGE_KEYS.hostRegistrationDraft,
      JSON.stringify(draft),
    );
  } else {
    localStorage.removeItem(STORAGE_KEYS.hostRegistrationDraft);
  }
}

export function loadActivePropertyId(): string | null {
  if (!isBrowser()) return null;
  return localStorage.getItem(STORAGE_KEYS.activePropertyId);
}

export function saveActivePropertyId(propertyId: string | null) {
  if (!isBrowser()) return;
  if (propertyId) {
    localStorage.setItem(STORAGE_KEYS.activePropertyId, propertyId);
  } else {
    localStorage.removeItem(STORAGE_KEYS.activePropertyId);
  }
}

export function loadReviews(): TourReview[] {
  if (!isBrowser()) return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.reviews);
    if (!raw) return [];
    return JSON.parse(raw) as TourReview[];
  } catch {
    return [];
  }
}

export function saveReviews(reviews: TourReview[]) {
  if (!isBrowser()) return;
  localStorage.setItem(STORAGE_KEYS.reviews, JSON.stringify(reviews));
}

export function loadBestReviewIds(): string[] {
  if (!isBrowser()) return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.bestReviewIds);
    if (!raw) return [];
    return JSON.parse(raw) as string[];
  } catch {
    return [];
  }
}

export function saveBestReviewIds(ids: string[]) {
  if (!isBrowser()) return;
  localStorage.setItem(STORAGE_KEYS.bestReviewIds, JSON.stringify(ids));
}

export function loadProfilePhoto(): string | null {
  if (!isBrowser()) return null;
  return localStorage.getItem(STORAGE_KEYS.profilePhoto);
}

export function saveProfilePhoto(url: string | null) {
  if (!isBrowser()) return;
  if (url) {
    localStorage.setItem(STORAGE_KEYS.profilePhoto, url);
  } else {
    localStorage.removeItem(STORAGE_KEYS.profilePhoto);
  }
}

export function loadHouseholdSurveyCompleted(): boolean {
  if (!isBrowser()) return false;
  return localStorage.getItem(STORAGE_KEYS.householdSurveyCompleted) === "true";
}

export function saveHouseholdSurveyCompleted(completed: boolean) {
  if (!isBrowser()) return;
  localStorage.setItem(
    STORAGE_KEYS.householdSurveyCompleted,
    String(completed),
  );
}

export function loadApplicationSurveyCompleted(): boolean {
  if (!isBrowser()) return false;
  return (
    localStorage.getItem(STORAGE_KEYS.applicationSurveyCompleted) === "true"
  );
}

export function saveApplicationSurveyCompleted(completed: boolean) {
  if (!isBrowser()) return;
  localStorage.setItem(
    STORAGE_KEYS.applicationSurveyCompleted,
    String(completed),
  );
}

type GuestHiddenMap = Record<string, string[]>;

function loadGuestHiddenMap(): GuestHiddenMap {
  if (!isBrowser()) return {};
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.guestHiddenProperties);
    if (!raw) return {};
    return JSON.parse(raw) as GuestHiddenMap;
  } catch {
    return {};
  }
}

function saveGuestHiddenMap(map: GuestHiddenMap) {
  if (!isBrowser()) return;
  localStorage.setItem(STORAGE_KEYS.guestHiddenProperties, JSON.stringify(map));
}

/** 미래주민 개인 ID별 메인에서 숨긴 단지 목록 */
export function loadGuestHiddenPropertyIds(guestUserKey: string): string[] {
  if (!guestUserKey) return [];
  return loadGuestHiddenMap()[guestUserKey] ?? [];
}

export function saveGuestHiddenPropertyIds(
  guestUserKey: string,
  propertyIds: string[],
) {
  if (!guestUserKey) return;
  const map = loadGuestHiddenMap();
  if (propertyIds.length === 0) {
    delete map[guestUserKey];
  } else {
    map[guestUserKey] = propertyIds;
  }
  saveGuestHiddenMap(map);
}
