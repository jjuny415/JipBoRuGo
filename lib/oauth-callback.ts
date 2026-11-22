// Page: Layout-2 (Login) — OAuth 콜백 code 1회 처리 (React Strict Mode·중복 방지)

const HANDLED_PREFIX = "zipborugo:oauth-handled:";

export function claimOAuthCode(provider: string, code: string): boolean {
  if (typeof window === "undefined") return true;

  const key = `${HANDLED_PREFIX}${provider}:${code}`;
  if (sessionStorage.getItem(key)) return false;

  sessionStorage.setItem(key, "1");
  return true;
}

export async function readOAuthError(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as { error?: string };
    return data.error ?? "로그인 처리에 실패했습니다.";
  } catch {
    return "로그인 처리에 실패했습니다.";
  }
}
