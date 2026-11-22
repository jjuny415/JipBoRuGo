// 핵심 4기능 밖 — 분석 수집은 끔. 호출부는 컴파일만 유지.
export function trackEvent(
  _name: string,
  _props?: Record<string, unknown>,
  _mode?: string,
): void {
  // no-op
}
