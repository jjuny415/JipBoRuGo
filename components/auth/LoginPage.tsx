"use client";

// Page: Layout-2 (Login — 간편 로그인)

import { useState } from "react";
import { motion } from "framer-motion";
import { useApp } from "@/components/providers/AppProvider";
import { signInWithGoogle } from "@/lib/auth-google";
import { getKakaoAuthorizeUrl } from "@/lib/kakao";
import {
  createNaverState,
  getNaverAuthorizeUrl,
  NAVER_STATE_KEY,
} from "@/lib/naver";
import { BrandHomeLink } from "@/components/layout/BrandHomeLink";
import { APP_NAME } from "@/lib/constants";

export function LoginPage() {
  const { signIn } = useApp();
  const [loading, setLoading] = useState<"google" | "kakao" | "naver" | null>(
    null,
  );

  const handleGoogle = async () => {
    if (loading) return;
    setLoading("google");
    try {
      const user = await signInWithGoogle();
      signIn(user);
    } catch {
      alert("구글 로그인에 실패했습니다. 다시 시도해 주세요.");
      setLoading(null);
    }
  };

  const handleKakao = () => {
    if (loading) return;
    setLoading("kakao");
    window.location.href = getKakaoAuthorizeUrl();
  };

  const handleNaver = () => {
    if (loading) return;
    if (!process.env.NEXT_PUBLIC_NAVER_CLIENT_ID) {
      alert("네이버 로그인 키가 아직 설정되지 않았습니다.");
      return;
    }
    setLoading("naver");
    const state = createNaverState();
    sessionStorage.setItem(NAVER_STATE_KEY, state);
    window.location.href = getNaverAuthorizeUrl(state);
  };

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col bg-white px-6 pb-[max(2.5rem,env(safe-area-inset-bottom))] pt-[max(2rem,env(safe-area-inset-top))]">
      {/* 타이틀 영역 */}
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <BrandHomeLink className="flex-col gap-4" iconSize={72}>
          <h1 className="text-4xl font-extrabold tracking-tight text-primary">
            집보러
            <span className="text-gray-900">GO</span>
          </h1>
        </BrandHomeLink>
        <p className="mt-4 text-sm text-gray-500">
          동네가이드와 함께하는 임장, 지금 시작해요
        </p>
      </div>

      {/* 하단 로그인 영역 */}
      <div className="flex flex-col gap-3">
        <p className="mb-1 text-center text-xs text-gray-400">
          간편하게 로그인하고 시작하기
        </p>

        {/* 구글 */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          onClick={handleGoogle}
          disabled={loading !== null}
          className="flex items-center justify-center gap-3 rounded-xl border border-gray-300 bg-white py-3.5 text-sm font-bold text-gray-700 disabled:opacity-60"
        >
          <GoogleIcon />
          {loading === "google" ? "로그인 중…" : "구글로 시작하기"}
        </motion.button>

        {/* 카카오 */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          onClick={handleKakao}
          disabled={loading !== null}
          className="flex items-center justify-center gap-3 rounded-xl bg-[#FEE500] py-3.5 text-sm font-bold text-[#191600] disabled:opacity-60"
        >
          <KakaoIcon />
          {loading === "kakao" ? "이동 중…" : "카카오로 시작하기"}
        </motion.button>

        {/* 네이버 */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          onClick={handleNaver}
          disabled={loading !== null}
          className="flex items-center justify-center gap-3 rounded-xl bg-[#03C75A] py-3.5 text-sm font-bold text-white disabled:opacity-60"
        >
          <NaverIcon />
          {loading === "naver" ? "이동 중…" : "네이버로 시작하기"}
        </motion.button>

        <p className="mt-2 text-center text-[11px] leading-relaxed text-gray-400">
          {APP_NAME} 로그인 시 서비스 이용약관 및<br />
          개인정보 처리방침에 동의하게 됩니다.
        </p>
      </div>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden>
      <path
        fill="#4285F4"
        d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.91c1.7-1.57 2.69-3.88 2.69-6.62Z"
      />
      <path
        fill="#34A853"
        d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.91-2.26c-.81.54-1.84.86-3.05.86-2.34 0-4.33-1.58-5.04-3.71H.96v2.33A9 9 0 0 0 9 18Z"
      />
      <path
        fill="#FBBC05"
        d="M3.96 10.71A5.41 5.41 0 0 1 3.68 9c0-.59.1-1.17.28-1.71V4.96H.96A9 9 0 0 0 0 9c0 1.45.35 2.82.96 4.04l3-2.33Z"
      />
      <path
        fill="#EA4335"
        d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58C13.46.89 11.43 0 9 0A9 9 0 0 0 .96 4.96l3 2.33C4.67 5.16 6.66 3.58 9 3.58Z"
      />
    </svg>
  );
}

function KakaoIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden>
      <path
        fill="#191600"
        d="M12 3C6.48 3 2 6.48 2 10.77c0 2.77 1.86 5.2 4.66 6.57-.2.72-.74 2.68-.85 3.1-.13.52.19.51.4.37.17-.11 2.62-1.78 3.68-2.5.69.1 1.4.16 2.11.16 5.52 0 10-3.48 10-7.7C24 6.48 17.52 3 12 3Z"
      />
    </svg>
  );
}

function NaverIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 20 20" aria-hidden>
      <path
        fill="#fff"
        d="M13.07 10.7 6.6 1.5H1.5v17h5.43V9.3l6.47 9.2h5.1v-17h-5.43v8.2Z"
      />
    </svg>
  );
}
