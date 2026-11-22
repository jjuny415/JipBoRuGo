"use client";

// Page: Layout-6 — 최소 프로필 (이름 + 로그아웃)

import { useApp } from "@/components/providers/AppProvider";
import { useApplication } from "@/components/providers/ApplicationProvider";
import { ProfilePhotoAvatar } from "@/components/mypage/ProfilePhotoAvatar";
import { LogoutButton } from "@/components/mypage/LogoutButton";
import { popSectionTitle, popStatBubble, popSticker } from "@/lib/pop-ui";

export function GuestProfileSection() {
  const { displayName } = useApp();
  const { appliedBookings } = useApplication();
  const tourCount = appliedBookings.length;

  return (
    <div className="pb-4">
      <div className="relative mb-20 rounded-[2rem] bg-gradient-to-br from-primary to-primary-deep px-4 pb-12 pt-6 shadow-[0_16px_36px_rgba(255,90,31,0.28)]">
        <div className="absolute -bottom-10 left-1/2 flex -translate-x-1/2 flex-col items-center">
          <ProfilePhotoAvatar displayName={displayName} />
          <p className="font-display mt-2 text-xl text-primary">
            {displayName}
          </p>
        </div>
      </div>

      <section className="mb-6 text-center">
        <div className="mx-auto mb-2 flex h-20 w-20 items-center justify-center rounded-[1.5rem] bg-mint-soft text-3xl shadow-[0_8px_20px_rgba(255,90,31,0.1)]">
          🚶
        </div>
        <p className={popSectionTitle}>동네 탐험가</p>
        <span className={`mt-1 ${popSticker}`}>구경하러 가는 중</span>
      </section>

      <section className="mb-8 flex justify-center">
        <div className={popStatBubble}>
          <span className="text-lg font-extrabold text-primary">{tourCount}</span>
          <span className="text-[10px] font-semibold text-gray-600">
            신청한 투어
          </span>
        </div>
      </section>

      <LogoutButton />
    </div>
  );
}
