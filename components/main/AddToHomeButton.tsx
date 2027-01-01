"use client";

// Page: Layout-3 (메인 첫 장 — 바탕 화면에 아이콘 추가 → 바로 설치 또는 Layout-3.3)

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { trackEvent } from "@/lib/analytics";
import { ROUTES } from "@/lib/constants";
import {
  canPromptInstall,
  detectInstallEnvironment,
  openInExternalBrowser,
  promptInstall,
  subscribeInstallPrompt,
  type InstallEnvironment,
} from "@/lib/install-prompt";

export function AddToHomeButton() {
  const router = useRouter();
  const [env, setEnv] = useState<InstallEnvironment | null>(null);

  useEffect(() => {
    const update = () => setEnv(detectInstallEnvironment());
    update();
    return subscribeInstallPrompt(update);
  }, []);

  if (!env || env === "installed") return null;

  const handleClick = async () => {
    trackEvent("add_to_home_click", { env, canPrompt: canPromptInstall() });
    if (env === "kakao" || env === "in-app-android") {
      openInExternalBrowser(env, ROUTES.install);
      return;
    }
    if (canPromptInstall()) {
      const accepted = await promptInstall();
      trackEvent("add_to_home_result", { accepted });
      return;
    }
    router.push(ROUTES.install);
  };

  return (
    <button
      type="button"
      onClick={() => void handleClick()}
      className="font-display inline-flex items-center rounded-full bg-primary px-5 py-2 text-[14px] text-white shadow-[0_6px_16px_rgba(255,90,31,0.28)] active:scale-[0.98]"
    >
      바탕 화면에 아이콘 추가
    </button>
  );
}
