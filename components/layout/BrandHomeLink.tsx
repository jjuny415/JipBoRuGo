"use client";

// Page: Layout-3~7 — 상단 브랜드 로고 → 메인 이동

import Image from "next/image";
import type { ReactNode } from "react";
import { AppLink } from "@/components/ui/AppLink";
import { APP_NAME, ROUTES } from "@/lib/constants";
import { useModeSwitch } from "@/hooks/useModeSwitch";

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
  textClassName = "text-xl font-extrabold tracking-tight text-primary",
  children,
}: BrandHomeLinkProps) {
  const { confirmLeaveIfNeeded } = useModeSwitch();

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
        className="shrink-0 rounded-lg"
        priority
      />
      {children ??
        (showName ? (
          <span className={textClassName}>{APP_NAME}</span>
        ) : null)}
    </AppLink>
  );
}
