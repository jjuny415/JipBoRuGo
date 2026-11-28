// Page: Layout-1~9 — Firestore users/{userKey} 동기화 (1단계, 저위험)

import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import { BLANK_PROFILE } from "@/types/application";
import { db } from "@/lib/firebase";
import type { UserKey, UserScopedData } from "@/types/user-store";
import { DEFAULT_HOST_GUIDE } from "@/lib/host-defaults";
import { stripUndefinedForFirestore } from "@/lib/firestore-sanitize";

const USERS_COLLECTION = "users";

/** 클라우드 동기화 대상 (프로필 사진 data URL 등 대용량 제외) */
export type CloudUserStore = Omit<UserScopedData, "profilePhotoUrl"> & {
  updatedAt?: unknown;
};

function usersDocRef(userKey: UserKey) {
  return doc(db, USERS_COLLECTION, userKey);
}

function toCloudPayload(data: UserScopedData): CloudUserStore {
  const { profilePhotoUrl: _photo, ...rest } = data;
  return rest;
}

function fromCloudPayload(raw: CloudUserStore): UserScopedData {
  return {
    version: 1,
    userInfo: raw.userInfo ?? null,
    profile: { ...BLANK_PROFILE, ...raw.profile },
    appMode: raw.appMode ?? "guest",
    profilePhotoUrl: null,
    householdSurveyCompleted: raw.householdSurveyCompleted ?? false,
    applicationSurveyCompleted: raw.applicationSurveyCompleted ?? false,
    guestHiddenPropertyIds: raw.guestHiddenPropertyIds ?? [],
    hostGuideTemplates: raw.hostGuideTemplates ?? { ...DEFAULT_HOST_GUIDE },
    hostRegistrationDraft: raw.hostRegistrationDraft ?? null,
    selectedScheduleId: raw.selectedScheduleId ?? null,
    activePropertyId: raw.activePropertyId ?? null,
  };
}

export async function fetchUserStoreFromFirestore(
  userKey: UserKey,
): Promise<UserScopedData | null> {
  const snap = await getDoc(usersDocRef(userKey));
  if (!snap.exists()) return null;
  return fromCloudPayload(snap.data() as CloudUserStore);
}

export async function syncUserStoreToFirestore(
  userKey: UserKey,
  data: UserScopedData,
): Promise<void> {
  await setDoc(
    usersDocRef(userKey),
    stripUndefinedForFirestore({
      ...toCloudPayload(data),
      updatedAt: serverTimestamp(),
    }),
    { merge: true },
  );
}

/**
 * userInfo는 필드 단위 병합 — 클라우드 업로드가 실패했던 로컬의 최신 동의·전화를
 * 예전 원격 값이 덮어써 온보딩이 다시 뜨는 일을 막는다.
 */
function mergeUserInfo(
  local: UserScopedData["userInfo"],
  remote: UserScopedData["userInfo"],
): UserScopedData["userInfo"] {
  if (!remote) return local;
  if (!local) return remote;
  return {
    ...local,
    ...remote,
    name: remote.name?.trim() || local.name,
    phone: remote.phone?.trim() || local.phone,
    legalConsentAt: remote.legalConsentAt || local.legalConsentAt,
  };
}

/** local + remote 병합 — 프로필·온보딩은 remote 우선(빈 값은 local 보존), 드래프트는 local 우선 */
export function mergeUserStores(
  local: UserScopedData,
  remote: UserScopedData,
): UserScopedData {
  return {
    ...local,
    userInfo: mergeUserInfo(local.userInfo, remote.userInfo),
    profile: remote.profile ?? local.profile,
    appMode: remote.userInfo?.role ?? remote.appMode ?? local.appMode,
    householdSurveyCompleted:
      remote.householdSurveyCompleted || local.householdSurveyCompleted,
    applicationSurveyCompleted:
      remote.applicationSurveyCompleted || local.applicationSurveyCompleted,
    guestHiddenPropertyIds:
      remote.guestHiddenPropertyIds.length > 0
        ? remote.guestHiddenPropertyIds
        : local.guestHiddenPropertyIds,
    hostGuideTemplates: remote.hostGuideTemplates ?? local.hostGuideTemplates,
    hostRegistrationDraft:
      local.hostRegistrationDraft ?? remote.hostRegistrationDraft,
    selectedScheduleId: local.selectedScheduleId ?? remote.selectedScheduleId,
    activePropertyId: local.activePropertyId ?? remote.activePropertyId,
    profilePhotoUrl: local.profilePhotoUrl,
  };
}
