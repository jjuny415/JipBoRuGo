// Page: Layout-5 / Layout-7.3 — 미래주민 신청 단위 관리

/** 신청 건별 고유 ID */
export function createApplicationId() {
  return `app-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function displayProfileField(value: string | undefined) {
  const trimmed = value?.trim();
  if (!trimmed || trimmed === "-") return "-";
  return trimmed;
}
