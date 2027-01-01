// 홈 화면 아이콘 추가 — 크롬의 설치 이벤트는 페이지가 뜰 때 한 번만 오므로 앱 시작 시점에 잡아 둔다.

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

let deferredPrompt: BeforeInstallPromptEvent | null = null;
const listeners = new Set<() => void>();

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredPrompt = event as BeforeInstallPromptEvent;
    listeners.forEach((fn) => fn());
  });
  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    listeners.forEach((fn) => fn());
  });
}

export function subscribeInstallPrompt(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function canPromptInstall(): boolean {
  return deferredPrompt !== null;
}

/** 크롬 설치 팝업을 띄운다. 설치하면 true */
export async function promptInstall(): Promise<boolean> {
  const event = deferredPrompt;
  if (!event) return false;
  deferredPrompt = null;
  await event.prompt();
  const { outcome } = await event.userChoice;
  return outcome === "accepted";
}

export type InstallEnvironment =
  | "installed"
  | "kakao"
  | "in-app-android"
  | "in-app-ios"
  | "ios"
  | "other";

export function detectInstallEnvironment(): InstallEnvironment {
  const ua = navigator.userAgent;
  const standalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  if (standalone) return "installed";

  const isIos =
    /iPhone|iPad|iPod/i.test(ua) ||
    (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  if (/KAKAOTALK/i.test(ua)) return "kakao";
  if (/Instagram|FBAN|FBAV|NAVER\(inapp|Line\/|DaumApps|everytimeApp|; wv\)/i.test(ua)) {
    return isIos ? "in-app-ios" : "in-app-android";
  }
  return isIos ? "ios" : "other";
}

export function isAndroid(): boolean {
  return /Android/i.test(navigator.userAgent);
}

/** 카톡·인앱 브라우저에서 기본 브라우저로 연다 (path를 주면 그 화면으로) */
export function openInExternalBrowser(
  env: "kakao" | "in-app-android",
  path?: string,
): void {
  const url = path ? `${window.location.origin}${path}` : window.location.href;
  if (env === "kakao") {
    window.location.href = `kakaotalk://web/openExternal?url=${encodeURIComponent(url)}`;
    return;
  }
  const withoutScheme = url.replace(/^https?:\/\//, "");
  window.location.href = `intent://${withoutScheme}#Intent;scheme=https;package=com.android.chrome;end`;
}
