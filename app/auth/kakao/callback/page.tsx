"use client";

// Page: Layout-2 (Login) — 카카오 로그인 콜백 처리

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useApp } from "@/components/providers/AppProvider";
import { getKakaoRedirectUri } from "@/lib/kakao";
import { ROUTES } from "@/lib/constants";
import type { AuthUser } from "@/types/auth";

function KakaoCallbackInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { signIn } = useApp();
  const [error, setError] = useState<string | null>(null);
  const handledRef = useRef(false);

  useEffect(() => {
    if (handledRef.current) return;
    handledRef.current = true;

    const code = searchParams.get("code");
    const kakaoError = searchParams.get("error");

    if (kakaoError || !code) {
      setError("카카오 로그인이 취소되었거나 실패했습니다.");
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
          throw new Error("kakao login failed");
        }
        const user = (await res.json()) as AuthUser;
        signIn(user);
        router.replace(ROUTES.home);
      } catch {
        setError("카카오 로그인 처리에 실패했습니다. 다시 시도해 주세요.");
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
            onClick={() => router.replace(ROUTES.login)}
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
    <Suspense
      fallback={
        <div className="min-h-dvh bg-white" aria-hidden />
      }
    >
      <KakaoCallbackInner />
    </Suspense>
  );
}
