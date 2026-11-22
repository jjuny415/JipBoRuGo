import { STORAGE_KEYS } from "@/lib/constants";
import type { UserKey } from "@/types/user-store";
import type { UserScopedData } from "@/types/user-store";

export function normalizeDisplayName(name: string): string {
  return name.trim();
}

export function isSameDisplayName(a: string, b: string): boolean {
  return normalizeDisplayName(a) === normalizeDisplayName(b);
}

function isBrowser() {
  return typeof window !== "undefined";
}

/** 동일 브라우저 localStorage에 등록된 다른 계정 이름 */
export function isDisplayNameTakenLocally(
  name: string,
  excludeUserKey?: UserKey,
): boolean {
  if (!isBrowser()) return false;

  const normalized = normalizeDisplayName(name);
  if (!normalized) return false;

  const taken = new Set<string>();

  const prefix = STORAGE_KEYS.userStorePrefix;
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (!key?.startsWith(prefix)) continue;

    const userKey = key.slice(prefix.length) as UserKey;
    if (excludeUserKey && userKey === excludeUserKey) continue;

    try {
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const store = JSON.parse(raw) as UserScopedData;
      const existing = store.userInfo?.name;
      if (existing?.trim()) taken.add(normalizeDisplayName(existing));
    } catch {
      // ignore malformed entries
    }
  }

  try {
    const legacyRaw = localStorage.getItem(STORAGE_KEYS.userInfo);
    if (legacyRaw) {
      const legacy = JSON.parse(legacyRaw) as { name?: string };
      if (legacy.name?.trim()) taken.add(normalizeDisplayName(legacy.name));
    }
  } catch {
    // ignore
  }

  return taken.has(normalized);
}

export async function isDisplayNameTaken(
  name: string,
  excludeUserKey?: UserKey | null,
): Promise<boolean> {
  const normalized = normalizeDisplayName(name);
  if (!normalized) return false;

  if (isDisplayNameTakenLocally(normalized, excludeUserKey ?? undefined)) {
    return true;
  }

  try {
    const res = await fetch("/api/users/check-name", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: normalized,
        excludeUserKey: excludeUserKey ?? undefined,
      }),
    });

    if (res.status === 503) {
      return false;
    }

    if (!res.ok) {
      return false;
    }

    const data = (await res.json()) as { taken?: boolean };
    return data.taken === true;
  } catch {
    return false;
  }
}
