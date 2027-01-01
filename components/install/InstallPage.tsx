"use client";

// Page: Layout-3.3 (홈 화면 아이콘 설치 — 로그인 없이, 카톡에서 브라우저로 넘어온 직후)

import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { APP_NAME, ROUTES } from "@/lib/constants";
import {
  canPromptInstall,
  detectInstallEnvironment,
  isAndroid,
  openInExternalBrowser,
  promptInstall,
  subscribeInstallPrompt,
  type InstallEnvironment,
} from "@/lib/install-prompt";
import { popButton } from "@/lib/pop-ui";

/** 크롬이 설치 가능 신호를 보내기까지 기다리는 시간 — 넘으면 메뉴 안내로 */
const PROMPT_WAIT_MS = 3500;

function StepList({ steps }: { steps: string[] }) {
  return (
    <ol className="mt-6 w-full space-y-3 text-left">
      {steps.map((step, index) => (
        <li
          key={step}
          className="flex gap-3 text-[15px] font-medium leading-relaxed text-soft-black"
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-[13px] font-bold text-white">
            {index + 1}
          </span>
          {step}
        </li>
      ))}
    </ol>
  );
}

export function InstallPage() {
  const router = useRouter();
  const [env, setEnv] = useState<InstallEnvironment | null>(null);
  const [canPrompt, setCanPrompt] = useState(false);
  const [waitedOut, setWaitedOut] = useState(false);
  const [installed, setInstalled] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const update = () => {
      setEnv(detectInstallEnvironment());
      setCanPrompt(canPromptInstall());
    };
    update();
    const timer = window.setTimeout(() => setWaitedOut(true), PROMPT_WAIT_MS);
    const unsubscribe = subscribeInstallPrompt(update);
    return () => {
      window.clearTimeout(timer);
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (env === "installed") router.replace(ROUTES.home);
  }, [env, router]);

  const handleInstall = async () => {
    const accepted = await promptInstall();
    if (accepted) setInstalled(true);
    else setCanPrompt(canPromptInstall());
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  let body: React.ReactNode = null;

  if (installed) {
    body = (
      <>
        <p className="mt-8 font-display text-[1.4rem] text-soft-black">
          홈 화면에 아이콘이 생겼어요!
        </p>
        <p className="mt-2 text-[14px] font-medium text-muted">
          이제 아이콘을 눌러 집보러GO를 열어 주세요.
        </p>
      </>
    );
  } else if (env === "kakao" || env === "in-app-android" || env === "in-app-ios") {
    body = (
      <>
        <p className="mt-8 font-display text-[1.3rem] text-soft-black">
          브라우저에서 열면 바로 추가돼요
        </p>
        {env === "in-app-ios" ? (
          <StepList
            steps={[
              "화면 구석의 ··· 메뉴에서 「Safari로 열기」를 눌러 주세요",
              "사파리에서 이 화면이 열리면 안내대로 추가하면 끝!",
            ]}
          />
        ) : (
          <button
            type="button"
            onClick={() => openInExternalBrowser(env, ROUTES.install)}
            className={`mt-8 w-full py-4 font-display text-[17px] ${popButton}`}
          >
            브라우저로 열기
          </button>
        )}
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="mt-4 text-[13px] font-semibold text-muted underline"
        >
          {copied ? "링크를 복사했어요. 브라우저 주소창에 붙여 넣어 주세요" : "링크 복사하기"}
        </button>
      </>
    );
  } else if (env === "ios") {
    body = (
      <>
        <p className="mt-8 font-display text-[1.3rem] text-soft-black">
          두 번만 누르면 아이콘이 생겨요
        </p>
        <StepList
          steps={[
            "화면 아래쪽 공유 버튼 ⬆︎ 을 눌러 주세요 (안 보이면 ··· 을 먼저)",
            "「홈 화면에 추가」 → 오른쪽 위 「추가」를 누르면 끝!",
          ]}
        />
        <div
          aria-hidden
          className="pointer-events-none fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 animate-bounce text-4xl text-primary"
        >
          ⬇︎
        </div>
      </>
    );
  } else if (canPrompt) {
    body = (
      <>
        <p className="mt-8 text-[14px] font-medium text-muted">
          버튼 하나면 홈 화면에 아이콘이 생겨요.
        </p>
        <button
          type="button"
          onClick={() => void handleInstall()}
          className={`mt-6 w-full py-4 font-display text-[18px] ${popButton}`}
        >
          바탕 화면에 아이콘 추가
        </button>
      </>
    );
  } else if (env && !waitedOut) {
    body = (
      <p className="mt-8 text-[14px] font-medium text-muted">
        아이콘을 준비하고 있어요…
      </p>
    );
  } else if (env) {
    body = (
      <>
        <p className="mt-8 font-display text-[1.3rem] text-soft-black">
          브라우저 메뉴에서 추가해요
        </p>
        <StepList
          steps={
            isAndroid()
              ? [
                  "오른쪽 위(또는 아래) ⋮ / ≡ 메뉴를 눌러 주세요",
                  "「앱 설치」 또는 「홈 화면에 추가」를 누르면 끝!",
                ]
              : [
                  "브라우저 메뉴를 열어 주세요",
                  "「앱 설치」 또는 「홈 화면에 추가」를 누르면 끝!",
                ]
          }
        />
      </>
    );
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col items-center justify-center bg-background px-6 pb-24 pt-[max(2rem,env(safe-area-inset-top))] text-center">
      <Image
        src="/icons/icon-512.png"
        alt={`${APP_NAME} 아이콘`}
        width={112}
        height={112}
        className="rounded-[1.75rem] shadow-[0_12px_28px_rgba(255,90,31,0.25)]"
        priority
      />
      <h1 className="mt-5 font-display text-[1.6rem] leading-snug text-soft-black">
        홈 화면에 {APP_NAME}를 놓아 두세요
      </h1>
      <p className="mt-1 text-[13px] font-medium text-muted">
        다음부터는 아이콘 하나로 바로 구경하러 가요.
      </p>
      {body}
    </main>
  );
}
