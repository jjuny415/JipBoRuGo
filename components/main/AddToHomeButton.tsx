"use client";

// Page: Layout-3 (메인 첫 장 — 바탕 화면에 아이콘 추가)

import { useEffect, useState } from "react";
import { trackEvent } from "@/lib/analytics";
import {
  canPromptInstall,
  detectInstallEnvironment,
  openInExternalBrowser,
  promptInstall,
  subscribeInstallPrompt,
  type InstallEnvironment,
} from "@/lib/install-prompt";

type Guide = "kakao" | "in-app-android" | "ios" | "in-app-ios" | "other" | null;

const OPEN_BROWSER_STEPS = {
  title: "브라우저에서 한 번만 더 눌러 주세요",
  steps: [
    "앱 안에서는 아이콘 추가가 막혀 있어요. 아래 버튼을 누르면 브라우저로 열려요",
    "열린 화면에서 「바탕 화면에 아이콘 추가」를 한 번 더 누르면 끝!",
  ],
};

const GUIDE_STEPS: Record<Exclude<Guide, null>, { title: string; steps: string[] }> = {
  kakao: OPEN_BROWSER_STEPS,
  "in-app-android": OPEN_BROWSER_STEPS,
  ios: {
    title: "두 번만 누르면 끝!",
    steps: [
      "화면 아래(또는 위)의 공유 버튼 ⬆︎ 을 눌러 주세요",
      "「홈 화면에 추가」를 누르면 아이콘이 생겨요",
    ],
  },
  "in-app-ios": {
    title: "사파리에서 열어 주세요",
    steps: [
      "화면 구석의 ··· 메뉴에서 「Safari로 열기」를 눌러 주세요",
      "사파리에서 이 버튼을 한 번 더 누르면 안내해 드릴게요",
    ],
  },
  other: {
    title: "브라우저 메뉴에서 추가해요",
    steps: [
      "오른쪽 위 ⋮ 메뉴를 눌러 주세요",
      "「홈 화면에 추가」 또는 「앱 설치」를 누르면 아이콘이 생겨요",
    ],
  },
};

export function AddToHomeButton() {
  const [env, setEnv] = useState<InstallEnvironment | null>(null);
  const [guide, setGuide] = useState<Guide>(null);

  useEffect(() => {
    const update = () => setEnv(detectInstallEnvironment());
    update();
    return subscribeInstallPrompt(update);
  }, []);

  if (!env || env === "installed") return null;

  const handleClick = async () => {
    trackEvent("add_to_home_click", { env, canPrompt: canPromptInstall() });
    if (canPromptInstall()) {
      const accepted = await promptInstall();
      trackEvent("add_to_home_result", { accepted });
      return;
    }
    setGuide(env);
  };

  const content = guide ? GUIDE_STEPS[guide] : null;
  const opensBrowser = guide === "kakao" || guide === "in-app-android";

  return (
    <>
      <button
        type="button"
        onClick={() => void handleClick()}
        className="font-display inline-flex items-center rounded-full bg-primary px-5 py-2 text-[14px] text-white shadow-[0_6px_16px_rgba(255,90,31,0.28)] active:scale-[0.98]"
      >
        바탕 화면에 아이콘 추가
      </button>

      {content ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/30"
          onClick={() => setGuide(null)}
        >
          <div
            role="dialog"
            aria-label="바탕 화면에 아이콘 추가 방법"
            className="w-full max-w-lg rounded-t-[1.75rem] bg-white px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-6 text-left pop-in"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="font-display text-[1.25rem] text-soft-black">{content.title}</p>
            <ol className="mt-4 space-y-3">
              {content.steps.map((step, index) => (
                <li key={step} className="flex gap-3 text-[14px] font-medium leading-relaxed text-soft-black">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-[12px] font-bold text-white">
                    {index + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
            <button
              type="button"
              onClick={() => {
                if (opensBrowser) {
                  openInExternalBrowser(guide);
                  return;
                }
                setGuide(null);
              }}
              className="mt-6 w-full rounded-full bg-primary py-3 text-sm font-bold text-white"
            >
              {opensBrowser ? "브라우저로 열기" : "알겠어요"}
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
