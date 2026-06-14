"use client";

// Page: Layout-6 (Guest-Profile)

import { useState } from "react";
import { useApp } from "@/components/providers/AppProvider";
import { useApplication } from "@/components/providers/ApplicationProvider";
import { ProfilePhotoAvatar } from "@/components/mypage/ProfilePhotoAvatar";
import { DEFAULT_PHONE } from "@/lib/constants";
import type { ProfileField } from "@/types/application";

const PROFILE_ROWS: {
  label: string;
  key: ProfileField | "phone";
}[] = [
  { label: "Phone", key: "phone" },
  { label: "Imjang Purpose", key: "purpose" },
  { label: "Housing Type", key: "housingType" },
  { label: "Age Group", key: "ageGroup" },
  { label: "Income Level", key: "incomeLevel" },
];

export function GuestProfileSection() {
  const { displayName } = useApp();
  const { profile, setProfileField, appliedBookings, reviews } =
    useApplication();
  const [editingField, setEditingField] = useState<ProfileField | null>(null);
  const [draft, setDraft] = useState("");

  const tourCount = appliedBookings.length;
  const reviewCount = reviews.length;
  const mannerScore = reviewCount > 0 ? "4.5" : "5.0";

  const startEdit = (key: ProfileField) => {
    setEditingField(key);
    setDraft(profile[key] === "-" ? "" : profile[key]);
  };

  const saveEdit = () => {
    if (editingField && draft.trim()) {
      setProfileField(editingField, draft.trim());
    }
    setEditingField(null);
  };

  return (
    <div className="pb-4">
      <div className="relative mb-20 rounded-xl bg-primary px-4 pb-12 pt-6">
        <div className="absolute -bottom-10 left-1/2 flex -translate-x-1/2 flex-col items-center">
          <ProfilePhotoAvatar displayName={displayName} />
          <p className="mt-2 text-lg font-extrabold text-primary">
            {displayName}
          </p>
        </div>
      </div>

      <section className="mb-6 text-center">
        <div className="mx-auto mb-2 flex h-20 w-20 items-center justify-center rounded-full bg-sky-50 text-3xl">
          🚶
        </div>
        <p className="text-sm font-extrabold text-primary">부동산 도전자</p>
        <p className="text-[10px] text-gray-500">활동 레벨</p>
      </section>

      <section className="mb-8 grid grid-cols-3 gap-3">
        {[
          { value: tourCount, label: "임장" },
          { value: reviewCount, label: "리뷰" },
          { value: mannerScore, label: "매너" },
        ].map((item) => (
          <div
            key={item.label}
            className="flex flex-col items-center rounded-full border-2 border-primary/30 py-4"
          >
            <span className="text-lg font-extrabold text-primary">
              {item.value}
            </span>
            <span className="text-[10px] font-semibold text-gray-600">
              {item.label}
            </span>
          </div>
        ))}
      </section>

      <ul className="divide-y divide-sky-100 border-t border-sky-100">
        {PROFILE_ROWS.map((row) => {
          const isPhone = row.key === "phone";
          const value = isPhone ? DEFAULT_PHONE : profile[row.key as ProfileField];

          return (
            <li key={row.key}>
              {editingField === row.key ? (
                <div className="flex items-center gap-2 py-3">
                  <span className="w-28 shrink-0 text-sm font-semibold text-primary">
                    {row.label}
                  </span>
                  <input
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    className="min-w-0 flex-1 rounded border border-sky-200 px-2 py-1 text-sm"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={saveEdit}
                    className="text-xs font-bold text-primary"
                  >
                    저장
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    !isPhone && startEdit(row.key as ProfileField)
                  }
                  className="flex w-full items-center justify-between gap-4 py-3 text-sm font-semibold text-primary"
                >
                  <span>{row.label}</span>
                  <span className="flex items-center gap-1 text-right text-primary/80">
                    {value}
                    {!isPhone ? <span className="text-gray-300">›</span> : null}
                  </span>
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
