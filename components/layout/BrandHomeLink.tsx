"use client";

// Page: Layout-3~7 — 상단 브랜드 로고 → 메인 이동

import Image from "next/image";
import type { ReactNode } from "react";
import { AppLink } from "@/components/ui/AppLink";
import { APP_NAME, ROUTES } from "@/lib/constants";
import { useLeaveConfirm } from "@/hooks/useLeaveConfirm";

interface BrandHomeLinkProps {
  showName?: boolean;
  iconSize?: number;
  className?: string;
  textClassName?: string;
  children?: ReactNode;
}

export function BrandHomeLink({
  showName = true,
  iconSize = 28,
  className = "",
  textClassName = "font-display text-2xl brand-wordmark",
  children,
}: BrandHomeLinkProps) {
  const confirmLeaveIfNeeded = useLeaveConfirm();

  return (
    <AppLink
      href={ROUTES.home}
      onClick={(e) => {
        if (!confirmLeaveIfNeeded()) {
          e.preventDefault();
        }
      }}
      className={`inline-flex items-center gap-2 transition-opacity hover:opacity-80 active:opacity-70 ${className}`}
      aria-label="메인 화면으로 이동"
    >
      <Image
        src="/icons/icon.svg"
        alt=""
        width={iconSize}
        height={iconSize}
        className="shrink-0 rounded-2xl"
        priority
      />
      {children ??
        (showName ? (
          <span className={textClassName}>{APP_NAME}</span>
        ) : null)}
    </AppLink>
  );
}
