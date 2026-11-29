// Page: Layout-1·6 — Firestore users/{userKey}가 프로필 원본 (이름·전화·동의·사진·소개 템플릿)

import {
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  type DocumentData,
  type Unsubscribe,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { DEFAULT_HOST_GUIDE, sanitizeMeetingPlace } from "@/lib/host-defaults";
import { stripUndefinedForFirestore } from "@/lib/firestore-sanitize";
import type { HostGuideTemplates } from "@/types/host-property";
import type { AppMode, UserInfo } from "@/types/user";

export interface UserProfileDoc {
  userInfo: UserInfo | null;
  profilePhotoUrl: string | null;
  hostGuideTemplates: HostGuideTemplates;
}

export const EMPTY_USER_PROFILE: UserProfileDoc = {
  userInfo: null,
  profilePhotoUrl: null,
  hostGuideTemplates: { ...DEFAULT_HOST_GUIDE },
};

function userDocRef(userKey: string) {
  return doc(db, "users", userKey);
}

export function normalizeUserInfo(
  raw: Partial<UserInfo> | null | undefined,
): UserInfo | null {
  if (!raw?.name?.trim()) return null;
  const role: AppMode = raw.role === "host" ? "host" : "guest";
  return {
    name: raw.name.trim(),
    role,
    phone: raw.phone?.trim() ?? "",
    legalConsentAt: raw.legalConsentAt?.trim() || undefined,
  };
}

export function normalizeHostGuideTemplates(
  raw: Partial<HostGuideTemplates> | undefined,
): HostGuideTemplates {
  return {
    ...DEFAULT_HOST_GUIDE,
    ...raw,
    meetingPlace: sanitizeMeetingPlace(
      raw?.meetingPlace ?? DEFAULT_HOST_GUIDE.meetingPlace,
    ),
  };
}

function fromDoc(raw: DocumentData): UserProfileDoc {
  return {
    userInfo: normalizeUserInfo(raw.userInfo),
    profilePhotoUrl:
      typeof raw.profilePhotoUrl === "string" && raw.profilePhotoUrl
        ? raw.profilePhotoUrl
        : null,
    hostGuideTemplates: normalizeHostGuideTemplates(raw.hostGuideTemplates),
  };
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

/**
 * 프로필 실시간 구독.
 * confirmed=false: 기기 사본에 문서가 없을 뿐 서버 확인 전 — 온보딩을 띄우는 근거로 쓰지 않는다.
 */
export function subscribeUserProfile(
  userKey: string,
  onChange: (profile: UserProfileDoc | null, confirmed: boolean) => void,
  onError: (error: unknown) => void,
): Unsubscribe {
  return onSnapshot(
    userDocRef(userKey),
    { includeMetadataChanges: true },
    (snap) => {
      if (snap.exists()) {
        onChange(fromDoc(snap.data()), true);
        return;
      }
      onChange(null, !snap.metadata.fromCache);
    },
    onError,
  );
}

export async function saveUserProfile(
  userKey: string,
  patch: Partial<UserProfileDoc>,
): Promise<void> {
  await setDoc(
    userDocRef(userKey),
    stripUndefinedForFirestore({ ...patch, updatedAt: serverTimestamp() }),
    { merge: true },
  );
}
