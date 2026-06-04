// Page: Layout-3~8 — 상대 경로 헬퍼 (절대 URL 사용 금지)

/** 항상 `/`로 시작하는 상대 경로만 반환 */
export function toPath(
  path: string,
  params?: Record<string, string | undefined | null>,
): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;

  if (!params) return normalized;

  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value != null && value !== "") {
      search.set(key, value);
    }
  });

  const query = search.toString();
  return query ? `${normalized}?${query}` : normalized;
}

/** 절대 URL이 섞여 있으면 pathname+search만 추출 */
export function ensureRelativePath(href: string): string {
  if (href.startsWith("/")) return href;

  try {
    const url = new URL(href);
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return href.startsWith("/") ? href : `/${href}`;
  }
}
