"use client";



// Page: Layout-3~6 — 하단 탭 바



import { usePathname } from "next/navigation";

import { ROUTES } from "@/lib/constants";

import { AppLink } from "@/components/ui/AppLink";



const tabs = [

  { href: ROUTES.home, label: "매물 LIST" },

  { href: ROUTES.mypage, label: "MY PAGE" },

] as const;



export function BottomTabBar() {

  const pathname = usePathname();



  return (

    <nav

      className="sticky bottom-0 z-20 border-t border-sky-200 bg-white px-4 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2"

      aria-label="하단 탭 내비게이션"

    >

      <div className="grid grid-cols-2 gap-2">

        {tabs.map((tab) => {

          const isActive =

            tab.href === ROUTES.home

              ? pathname === ROUTES.home

              : pathname.startsWith(tab.href);



          return (

            <AppLink

              key={tab.href}

              href={tab.href}

              className={[

                "flex h-14 items-center justify-center rounded-t-2xl border-2 text-center text-sm font-extrabold transition-colors",

                isActive

                  ? "border-sky-300 bg-sky-50/60 text-primary shadow-[inset_0_2px_0_0_#B3E0F2]"

                  : "border-sky-200 bg-white text-primary/80 hover:bg-sky-50/40",

              ].join(" ")}

              aria-current={isActive ? "page" : undefined}

            >

              {tab.label}

            </AppLink>

          );

        })}

      </div>

    </nav>

  );

}


