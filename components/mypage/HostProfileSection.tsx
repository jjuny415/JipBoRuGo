"use client";

// Page: Layout-8 (Host Mode 3 - My Page)

import type { HostDisplayProfile } from "@/lib/host-profile";
import { ProfilePhotoAvatar } from "@/components/mypage/ProfilePhotoAvatar";

interface HostProfileSectionProps {
  profile: HostDisplayProfile;
}

const PROFILE_ROWS: {
  label: string;
  key: keyof HostDisplayProfile;
}[] = [
  { label: "Phone", key: "phone" },
  { label: "introduction", key: "introduction" },
  { label: "교통 및 주차", key: "transportationParking" },
  { label: "미팅 장소", key: "meetingPlace" },
  { label: "임장코스안내", key: "tourCourseGuide" },
  { label: "주의사항", key: "precautions" },
];

export function HostProfileSection({ profile }: HostProfileSectionProps) {
  return (
    <section className="mb-8">
      <h2 className="mb-4 text-sm font-extrabold text-primary">My Profile</h2>
      <div className="relative mb-16 rounded-xl bg-primary/90 px-4 pb-12 pt-6">
        <div className="absolute -bottom-10 left-1/2 flex -translate-x-1/2 flex-col items-center">
          <ProfilePhotoAvatar displayName={profile.name} />
          <p className="mt-2 text-lg font-extrabold text-primary">
            {profile.name}
          </p>
        </div>
      </div>

      <ul className="mt-6 space-y-3 border-t border-sky-100 pt-4">
        {PROFILE_ROWS.map((row) => (
          <li
            key={row.key}
            className="flex flex-col gap-1 text-sm font-semibold text-primary sm:flex-row sm:justify-between sm:gap-4"
          >
            <span className="shrink-0">{row.label}</span>
            <span className="text-right font-medium leading-snug text-primary/90">
              {profile[row.key]}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
