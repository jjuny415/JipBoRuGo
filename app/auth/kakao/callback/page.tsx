"use client";

// Page: Layout-2 (Login) — 카카오 로그인 콜백 처리

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useApp } from "@/components/providers/AppProvider";
import { getKakaoRedirectUri, KAKAO_STATE_KEY } from "@/lib/kakao";
import { ROUTES } from "@/lib/constants";
import { finalizeOAuthLogin } from "@/lib/auth-login-client";
import { claimOAuthCode, readOAuthError } from "@/lib/oauth-callback";

function KakaoCallbackInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { signIn } = useApp();
  const [error, setError] = useState<string | null>(null);
  const startedRef = useRef(false);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    const code = searchParams.get("code");
    const state = searchParams.get("state");
    const kakaoError = searchParams.get("error");
    const savedState = sessionStorage.getItem(KAKAO_STATE_KEY);
    sessionStorage.removeItem(KAKAO_STATE_KEY);

    if (kakaoError || !code) {
      setError("카카오 로그인이 취소되었거나 실패했습니다.");
      return;
    }
    if (!state || !savedState || savedState !== state) {
      setError("잘못된 접근입니다. 다시 시도해 주세요.");
      return;
    }

    if (!claimOAuthCode("kakao", code)) {
      router.replace(ROUTES.home);
      return;
    }

    (async () => {
      try {
        const res = await fetch("/api/auth/kakao", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code, redirectUri: getKakaoRedirectUri() }),
        });

        if (!res.ok) {
          const message = await readOAuthError(res);
          throw new Error(message);
        }

        const user = await finalizeOAuthLogin(res);
        signIn(user);
        router.replace(ROUTES.home);
      } catch (err) {
        const message =
          err instanceof Error && err.message
            ? err.message
            : "카카오 로그인 처리에 실패했습니다. 다시 시도해 주세요.";
        setError(message);
      }
    })();
  }, [searchParams, signIn, router]);

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col items-center justify-center gap-4 bg-white px-6 text-center">
      {error ? (
        <>
          <p className="text-sm font-semibold text-gray-700">{error}</p>
          <button
            type="button"
            onClick={() => router.replace(ROUTES.home)}
            className="rounded-xl bg-primary px-6 py-3 text-sm font-extrabold text-white"
          >
            로그인 화면으로
          </button>
        </>
      ) : (
        <>
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="text-sm text-gray-500">카카오 로그인 처리 중…</p>
        </>
      )}
    </div>
  );
}

export default function KakaoCallbackPage() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-white" aria-hidden />}>
      <KakaoCallbackInner />
    </Suspense>
  );
}
