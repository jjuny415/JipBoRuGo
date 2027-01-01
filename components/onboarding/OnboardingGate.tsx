"use client";

// Page: Layout-2 → Layout-1 (Auth Gate — 로그인 방식2)
// 진입 우선순위: 미로그인 → 로그인(Layout 2) → 미온보딩 → 정보입력(Layout 1) → 메인
// authUser(소셜 로그인)가 단일 진실원. 이전 userInfo가 남아 있어도 로그인 없이는 진입 불가.

import { usePathname } from "next/navigation";
import { useApp } from "@/components/providers/AppProvider";
import { LoginPage } from "@/components/auth/LoginPage";
import { OnboardingForm } from "@/components/onboarding/OnboardingForm";

export function OnboardingGate({ children }: { children: React.ReactNode }) {
  const { isHydrated, isAuthenticated, isOnboarded } = useApp();
  const pathname = usePathname();

  // localStorage 확인 전에는 깜빡임 방지를 위해 빈 화면 유지
  if (!isHydrated) {
    return <div className="min-h-dvh bg-background" aria-hidden />;
  }

  // 인증 콜백·약관 문서는 게이트를 통과 (온보딩 중에도 약관을 읽을 수 있게)
  const isAuthCallback = pathname?.startsWith("/auth/") ?? false;
  const isLegalDoc = pathname?.startsWith("/legal/") ?? false;
  const isInstallPage = pathname === "/install";
  if (isAuthCallback || isLegalDoc || isInstallPage) {
    return <>{children}</>;
  }

  // 1) 미로그인 → 로그인 화면(Layout 2)을 최우선으로 노출
  if (!isAuthenticated) {
    return <LoginPage />;
  }

  // 2) 로그인됨 + 기본 정보 미입력 → 정보 입력(Layout 1)
  if (!isOnboarded) {
    return <OnboardingForm />;
  }

  // 3) 로그인 + 온보딩 완료 → 다음 레이아웃(메인 등)
  return <>{children}</>;
}
