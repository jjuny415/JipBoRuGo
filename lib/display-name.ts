export function normalizeDisplayName(name: string): string {
  return name.trim();
}

export function isSameDisplayName(a: string, b: string): boolean {
  return normalizeDisplayName(a) === normalizeDisplayName(b);
}

/** 다른 계정이 이미 쓰는 이름인지 — 서버(users 컬렉션) 기준, 확인 불가면 통과 */
export async function isDisplayNameTaken(
  name: string,
  excludeUserKey?: string | null,
): Promise<boolean> {
  const normalized = normalizeDisplayName(name);
  if (!normalized) return false;

  try {
    const res = await fetch("/api/users/check-name", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: normalized,
        excludeUserKey: excludeUserKey ?? undefined,
      }),
    });
    if (!res.ok) return false;
    const data = (await res.json()) as { taken?: boolean };
    return data.taken === true;
  } catch {
    return false;
  }
}
