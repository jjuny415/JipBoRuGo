// Page: Layout-2~9 — 계정 단일 키 `${provider}:${uid}`

import type { AuthUser } from "@/types/auth";
import type { RegisteredProperty } from "@/types/host-property";

export function getAuthUserKey(user: AuthUser | null | undefined): string | null {
  if (!user?.uid || !user.provider) return null;
  return `${user.provider}:${user.uid}`;
}

/** Firebase Auth custom token uid (최대 128자) */
export function isValidUserKey(userKey: string): boolean {
  return (
    /^(google|kakao|naver):[\w.-]+$/.test(userKey) &&
    userKey.length >= 3 &&
    userKey.length <= 128
  );
}

/** `provider:uid` → uid, 이미 uid-only면 그대로 */
export function getUserKeyUid(userKey: string): string {
  const i = userKey.indexOf(":");
  return i >= 0 ? userKey.slice(i + 1) : userKey;
}

/**
 * 저장 creatorId ↔ 로그인 키 비교.
 * - 정식: `google:abc`
 * - 레거시/시드: `abc` (uid only)
 */
export function matchesUserKey(
  storedCreatorId: string,
  userKey: string | null | undefined,
): boolean {
  if (!userKey || !storedCreatorId) return false;
  if (storedCreatorId === userKey) return true;

  const storedUid = getUserKeyUid(storedCreatorId);
  const authUid = getUserKeyUid(userKey);
  return storedUid === authUid && Boolean(storedUid);
}

/**
 * 레거시 uid-only를 현재 로그인 키로 승격.
 * 다른 사용자·이미 정식 키면 그대로 둔다.
 */
export function canonicalizeCreatorId(
  storedCreatorId: string,
  userKey: string | null | undefined,
): string {
  if (!storedCreatorId) return userKey ?? "";
  if (!userKey) return storedCreatorId;
  if (storedCreatorId === userKey) return storedCreatorId;
  if (isValidUserKey(storedCreatorId)) return storedCreatorId;
  if (storedCreatorId === getUserKeyUid(userKey)) return userKey;
  return storedCreatorId;
}

/** 로드/로그인 시 creatorId를 정식 키로 맞추고, 변경 여부 반환 */
export function normalizePropertiesCreatorIds(
  properties: RegisteredProperty[],
  userKey: string | null | undefined,
): { properties: RegisteredProperty[]; changed: boolean } {
  if (!userKey || properties.length === 0) {
    return { properties, changed: false };
  }

  let changed = false;
  const next = properties.map((property) => {
    const creatorId = canonicalizeCreatorId(property.creatorId, userKey);
    if (creatorId === property.creatorId) return property;
    changed = true;
    return { ...property, creatorId };
  });

  return { properties: changed ? next : properties, changed };
}
