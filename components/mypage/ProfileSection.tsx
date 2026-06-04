"use client";

// Page: Layout-6 (My Page)

import { useApp } from "@/components/providers/AppProvider";
import { useApplication } from "@/components/providers/ApplicationProvider";
import { ProfilePhotoAvatar } from "@/components/mypage/ProfilePhotoAvatar";
import { DEFAULT_PHONE } from "@/lib/constants";

const PROFILE_ROWS = [
  { label: "Phone", key: "phone" as const },
  { label: "Imjang Purpose", key: "purpose" as const },
  { label: "Housing Type", key: "housingType" as const },
  { label: "Age Group", key: "ageGroup" as const },
  { label: "Income Level", key: "incomeLevel" as const },
] as const;

export function ProfileSection() {
  const { displayName } = useApp();
  const { profile } = useApplication();

  return (
    <section className="mb-8">
      <h2 className="mb-4 text-sm font-extrabold text-primary">My Profile</h2>
      <div className="relative mb-16 rounded-xl bg-primary/90 px-4 pb-12 pt-6">
        <div className="absolute -bottom-10 left-1/2 flex -translate-x-1/2 flex-col items-center">
          <ProfilePhotoAvatar displayName={displayName} />
          <p className="mt-2 text-lg font-extrabold text-primary">{displayName}</p>
        </div>
      </div>

      <ul className="mt-6 space-y-3 border-t border-sky-100 pt-4">
        {PROFILE_ROWS.map((row) => (
          <li
            key={row.key}
            className="flex justify-between gap-4 text-sm font-semibold text-primary"
          >
            <span>{row.label}</span>
            <span className="text-right">
              {row.key === "phone" ? DEFAULT_PHONE : profile[row.key]}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
