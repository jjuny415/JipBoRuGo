// Page: Layout-1~9 — 사용자 ID(provider:uid)별 localStorage

import { BLANK_PROFILE } from "@/types/application";
import type {
  HostRegistrationDraft,
} from "@/types/host-property";
import type { AppMode, UserInfo } from "@/types/user";
import type { UserKey, UserScopedData } from "@/types/user-store";
import {
  DEFAULT_HOST_GUIDE,
  sanitizeMeetingPlace,
  sanitizeOneLineIntro,
} from "@/lib/host-defaults";
import { STORAGE_KEYS } from "@/lib/constants";
import {
  fetchUserStoreFromFirestore,
  mergeUserStores,
  syncUserStoreToFirestore,
} from "@/lib/firebase-users";

export const USER_STORE_SYNCED_EVENT = "zipborugo:user-store-synced";

function isBrowser() {
  return typeof window !== "undefined";
}

function userStoreKey(userKey: UserKey) {
  return `${STORAGE_KEYS.userStorePrefix}${userKey}`;
}

export function createEmptyUserStore(): UserScopedData {
  return {
    version: 1,
    userInfo: null,
    profile: { ...BLANK_PROFILE },
    appMode: "guest",
    profilePhotoUrl: null,
    householdSurveyCompleted: false,
    applicationSurveyCompleted: false,
    guestHiddenPropertyIds: [],
    hostGuideTemplates: { ...DEFAULT_HOST_GUIDE },
    hostRegistrationDraft: null,
    selectedScheduleId: null,
    activePropertyId: null,
  };
}

function normalizeAppMode(mode: unknown): AppMode {
  return mode === "host" ? "host" : "guest";
}

function normalizeUserInfo(raw: Partial<UserInfo> | null | undefined): UserInfo | null {
  if (!raw?.name?.trim()) return null;
  return {
    name: raw.name.trim(),
    role: normalizeAppMode(raw.role),
    phone: raw.phone?.trim() ?? "",
    legalConsentAt: raw.legalConsentAt?.trim() || undefined,
  };
}

function normalizeStore(raw: Partial<UserScopedData>): UserScopedData {
  const base = createEmptyUserStore();
  const draft = raw.hostRegistrationDraft;
  return {
    version: 1,
    userInfo: normalizeUserInfo(raw.userInfo),
    profile: { ...base.profile, ...raw.profile },
    appMode: normalizeAppMode(raw.appMode),
    profilePhotoUrl: raw.profilePhotoUrl ?? null,
    householdSurveyCompleted: raw.householdSurveyCompleted ?? false,
    applicationSurveyCompleted: raw.applicationSurveyCompleted ?? false,
    guestHiddenPropertyIds: raw.guestHiddenPropertyIds ?? [],
    hostGuideTemplates: {
      ...DEFAULT_HOST_GUIDE,
      ...raw.hostGuideTemplates,
      meetingPlace: sanitizeMeetingPlace(
        raw.hostGuideTemplates?.meetingPlace ?? DEFAULT_HOST_GUIDE.meetingPlace,
      ),
    },
    hostRegistrationDraft: draft
      ? {
          ...draft,
          oneLineIntro: sanitizeOneLineIntro(draft.oneLineIntro ?? ""),
          tourDescription: draft.tourDescription ?? "",
          guideDetail: {
            ...draft.guideDetail,
            meetingPlace: sanitizeMeetingPlace(draft.guideDetail?.meetingPlace ?? ""),
          },
        }
      : null,
    selectedScheduleId: raw.selectedScheduleId ?? null,
    activePropertyId: raw.activePropertyId ?? null,
  };
}

function loadLegacyGuestHiddenIds(userKey: UserKey): string[] {
  if (!isBrowser()) return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.guestHiddenProperties);
    if (!raw) return [];
    const map = JSON.parse(raw) as Record<string, string[]>;
    return map[userKey] ?? [];
  } catch {
    return [];
  }
}

function loadLegacyAppMode(): AppMode {
  if (!isBrowser()) return "guest";
  const stored = localStorage.getItem(STORAGE_KEYS.appMode);
  if (stored === "host") return "host";
  if (stored === "guest" || stored === "owner") return "guest";
  if (localStorage.getItem(STORAGE_KEYS.hostMode) === "true") {
    return "host";
  }
  return "guest";
}

/** 예전 전역 localStorage → 현재 userKey 계정 데이터로 1회 이전 */
function migrateLegacyUserStore(userKey: UserKey): UserScopedData | null {
  if (!isBrowser()) return null;

  const store = createEmptyUserStore();
  let hasLegacy = false;

  try {
    const legacyUserInfo = localStorage.getItem(STORAGE_KEYS.userInfo);
    if (legacyUserInfo) {
      store.userInfo = normalizeUserInfo(JSON.parse(legacyUserInfo));
      hasLegacy = true;
    }
  } catch {
    // ignore
  }

  try {
    const legacyProfile = localStorage.getItem(STORAGE_KEYS.profile);
    if (legacyProfile) {
      store.profile = { ...BLANK_PROFILE, ...JSON.parse(legacyProfile) };
      hasLegacy = true;
    }
  } catch {
    // ignore
  }

  if (localStorage.getItem(STORAGE_KEYS.profilePhoto)) {
    store.profilePhotoUrl = localStorage.getItem(STORAGE_KEYS.profilePhoto);
    hasLegacy = true;
  }

  if (localStorage.getItem(STORAGE_KEYS.householdSurveyCompleted) === "true") {
    store.householdSurveyCompleted = true;
    hasLegacy = true;
  }

  if (localStorage.getItem(STORAGE_KEYS.applicationSurveyCompleted) === "true") {
    store.applicationSurveyCompleted = true;
    hasLegacy = true;
  }

  try {
    const legacyTemplates = localStorage.getItem(STORAGE_KEYS.hostGuideTemplates);
    if (legacyTemplates) {
      store.hostGuideTemplates = {
        ...DEFAULT_HOST_GUIDE,
        ...JSON.parse(legacyTemplates),
      };
      hasLegacy = true;
    }
  } catch {
    // ignore
  }

  try {
    const legacyDraft = localStorage.getItem(STORAGE_KEYS.hostRegistrationDraft);
    if (legacyDraft) {
      store.hostRegistrationDraft = JSON.parse(
        legacyDraft,
      ) as HostRegistrationDraft;
      hasLegacy = true;
    }
  } catch {
    // ignore
  }

  const legacySchedule = localStorage.getItem(STORAGE_KEYS.selectedSchedule);
  if (legacySchedule) {
    store.selectedScheduleId = legacySchedule;
    hasLegacy = true;
  }

  const legacyActive = localStorage.getItem(STORAGE_KEYS.activePropertyId);
  if (legacyActive) {
    store.activePropertyId = legacyActive;
    hasLegacy = true;
  }

  const hidden = loadLegacyGuestHiddenIds(userKey);
  if (hidden.length > 0) {
    store.guestHiddenPropertyIds = hidden;
    hasLegacy = true;
  }

  store.appMode = store.userInfo?.role ?? loadLegacyAppMode();

  if (!hasLegacy) return null;
  return normalizeStore(store);
}

export function loadUserStore(userKey: UserKey): UserScopedData {
  if (!isBrowser() || !userKey) return createEmptyUserStore();

  try {
    const raw = localStorage.getItem(userStoreKey(userKey));
    if (raw) {
      return normalizeStore(JSON.parse(raw) as Partial<UserScopedData>);
    }
  } catch {
    // fall through to migration
  }

  const migrated = migrateLegacyUserStore(userKey);
  if (migrated) {
    saveUserStore(userKey, migrated);
    return migrated;
  }

  return createEmptyUserStore();
}

function saveUserStoreLocal(userKey: UserKey, data: UserScopedData) {
  if (!isBrowser() || !userKey) return;
  localStorage.setItem(userStoreKey(userKey), JSON.stringify(normalizeStore(data)));
}

function pushUserStoreToCloud(userKey: UserKey, data: UserScopedData) {
  void syncUserStoreToFirestore(userKey, data).catch((error) => {
    console.warn("Firestore users 동기화 실패 (로컬 데이터는 유지됩니다):", error);
  });
}

export function saveUserStore(
  userKey: UserKey,
  data: UserScopedData,
  options?: { skipCloud?: boolean },
) {
  saveUserStoreLocal(userKey, data);
  if (!options?.skipCloud) {
    pushUserStoreToCloud(userKey, data);
  }
}

/** Firestore ↔ local 병합 (로그인·앱 시작 시) */
export async function refreshUserStoreFromCloud(
  userKey: UserKey,
): Promise<UserScopedData> {
  const local = loadUserStore(userKey);

  try {
    const remote = await fetchUserStoreFromFirestore(userKey);
    if (!remote) {
      if (local.userInfo?.phone || local.userInfo?.name) {
        pushUserStoreToCloud(userKey, local);
      }
      return local;
    }

    const merged = mergeUserStores(local, remote);
    saveUserStoreLocal(userKey, merged);
    pushUserStoreToCloud(userKey, merged);

    if (isBrowser()) {
      window.dispatchEvent(
        new CustomEvent(USER_STORE_SYNCED_EVENT, { detail: { userKey } }),
      );
    }

    return merged;
  } catch (error) {
    console.warn("Firestore users 불러오기 실패 (로컬 데이터 사용):", error);
    return local;
  }
}

export function patchUserStore(
  userKey: UserKey,
  patch: Partial<UserScopedData>,
): UserScopedData {
  const next = normalizeStore({ ...loadUserStore(userKey), ...patch });
  saveUserStore(userKey, next);
  return next;
}

/** 온보딩 완료 — 이름·전화·약관 동의 */
export function isUserOnboarded(userInfo: UserInfo | null): boolean {
  if (!userInfo) return false;
  return (
    userInfo.name.trim().length > 0 &&
    userInfo.phone.trim().length > 0 &&
    Boolean(userInfo.legalConsentAt?.trim())
  );
}

/** 소셜 로그인 직후 userInfo 초안 (이름 prefill) */
export function bootstrapUserInfoFromAuth(
  authName: string | undefined,
  role: AppMode = "guest",
): UserInfo | null {
  const name = authName?.trim();
  if (!name) return null;
  return { name, role, phone: "" };
}

export function syncUserInfo(
  userKey: UserKey,
  info: UserInfo,
): UserScopedData {
  return patchUserStore(userKey, {
    userInfo: info,
    appMode: info.role,
  });
}

export function syncUserPhone(userKey: UserKey, phone: string): UserScopedData {
  const store = loadUserStore(userKey);
  if (!store.userInfo) return store;
  return patchUserStore(userKey, {
    userInfo: { ...store.userInfo, phone: phone.trim() },
  });
}

export function syncProfilePhoto(
  userKey: UserKey,
  url: string | null,
): UserScopedData {
  return patchUserStore(userKey, { profilePhotoUrl: url });
}
