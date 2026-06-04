"use client";



// Page: Layout-3~6 — 공통 헤더



import { APP_NAME, ROUTES } from "@/lib/constants";

import { HostModeToggle } from "@/components/main/HostModeToggle";

import { AppLink } from "@/components/ui/AppLink";

import { useModeSwitch } from "@/hooks/useModeSwitch";



export function Header() {

  const { confirmLeaveIfNeeded } = useModeSwitch();



  return (

    <header className="sticky top-0 z-20 border-b border-sky-100/80 bg-white/95 px-5 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] backdrop-blur-sm">

      <div className="flex items-center justify-between gap-3">

        <AppLink

          href={ROUTES.home}

          onClick={(e) => {

            if (!confirmLeaveIfNeeded()) {

              e.preventDefault();

            }

          }}

          className="text-xl font-extrabold tracking-tight text-primary transition-opacity hover:opacity-80 active:opacity-70"

          aria-label="메인 화면으로 이동"

        >

          {APP_NAME}

        </AppLink>

        <HostModeToggle />

      </div>

    </header>

  );

}


