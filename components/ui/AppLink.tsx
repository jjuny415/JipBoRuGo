"use client";

// Page: Layout-3~8 — Next.js Link 래퍼 (상대 경로 전용)

import Link from "next/link";
import type { ComponentProps } from "react";
import { ensureRelativePath } from "@/lib/paths";

type AppLinkProps = Omit<ComponentProps<typeof Link>, "href"> & {
  href: string;
};

/** 모바일·PWA 환경에서도 동작하는 상대 경로 Link */
export function AppLink({ href, prefetch = true, ...props }: AppLinkProps) {
  const safeHref = ensureRelativePath(href);

  return <Link href={safeHref} prefetch={prefetch} {...props} />;
}
