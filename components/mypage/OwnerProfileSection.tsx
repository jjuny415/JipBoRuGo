"use client";

// Page: Layout-9.4 / Layout-9.5 (Owner-Profile)

import { useState } from "react";
import { useApp } from "@/components/providers/AppProvider";
import { useApplication } from "@/components/providers/ApplicationProvider";
import { ProfilePhotoAvatar } from "@/components/mypage/ProfilePhotoAvatar";
import { OwnerPropertyReportSection } from "@/components/owner/OwnerPropertyReportSection";
import { LogoutButton } from "@/components/mypage/LogoutButton";
import { AppLink } from "@/components/ui/AppLink";
import { DEFAULT_PHONE, ROUTES } from "@/lib/constants";
import { toPath } from "@/lib/paths";
import type { HostDisplayProfile } from "@/lib/host-profile";

interface OwnerProfileSectionProps {
  profile: HostDisplayProfile;
  onUpdateProfile: (patch: Partial<HostDisplayProfile>) => void;
}

type EditableField = "phone" | "meetingPlace" | "oneLineNote";

const PROFILE_ROWS: { label: string; key: EditableField }[] = [
  { label: "Phone", key: "phone" },
  { label: "Meeting Location", key: "meetingPlace" },
  { label: "한 줄 노트", key: "oneLineNote" },
];

export function OwnerProfileSection({
  profile,
  onUpdateProfile,
}: OwnerProfileSectionProps) {
  const { displayName, phone } = useApp();
  const { getCompletedSchedules, getPrimaryHostKey, getReviewSummary } =
    useApplication();

  const [editingField, setEditingField] = useState<EditableField | null>(null);
  const [draft, setDraft] = useState("");

  const tourCount = getCompletedSchedules().length;
  const hostKey = getPrimaryHostKey();
  const reviewSummary = hostKey ? getReviewSummary(hostKey) : null;
  const reviewCount = reviewSummary?.totalCount ?? 0;
  const mannerScore =
    reviewSummary && reviewSummary.totalCount > 0
      ? reviewSummary.averageRating.toFixed(1)
      : "4.5";

  const startEdit = (key: EditableField) => {
    setEditingField(key);
    setDraft(profile[key] === "-" ? "" : profile[key]);
  };

  const saveEdit = () => {
    if (editingField && draft.trim()) {
      onUpdateProfile({ [editingField]: draft.trim() });
    }
    setEditingField(null);
  };

  return (
    <div className="pb-4">
      <div className="relative mb-20 rounded-xl bg-primary px-4 pb-12 pt-6">
        <div className="absolute -bottom-10 left-1/2 flex -translate-x-1/2 flex-col items-center">
          <ProfilePhotoAvatar displayName={displayName} />
          <p className="mt-2 text-lg font-extrabold text-primary">
            {displayName || profile.name}
          </p>
        </div>
      </div>

      <section className="mb-6 text-center">
        <div className="mx-auto mb-2 flex h-24 w-24 items-center justify-center text-5xl">
          🧳
        </div>
        <p className="text-sm font-extrabold text-primary">부동산 전문가</p>
        <p className="text-[10px] text-gray-500">활동 레벨</p>
      </section>

      <section className="mb-8 grid grid-cols-3 gap-3">
        {[
          {
            value: tourCount,
            label: "임장",
            href: `${ROUTES.mypage}?view=schedule`,
          },
          {
            value: reviewCount,
            label: "리뷰",
            href: hostKey
              ? toPath(ROUTES.reviewList, { hostKey })
              : ROUTES.mypage,
          },
          { value: mannerScore, label: "매너", href: ROUTES.mypage },
        ].map((item) => (
          <AppLink
            key={item.label}
            href={item.href}
            className="flex flex-col items-center rounded-full border-2 border-primary/30 py-4 transition-colors active:bg-sky-50"
          >
            <span className="text-lg font-extrabold text-primary">
              {item.value}
            </span>
            <span className="text-[10px] font-semibold text-gray-600">
              {item.label}
            </span>
          </AppLink>
        ))}
      </section>

      <ul className="mb-8 divide-y divide-sky-100 border-t border-sky-100">
        {PROFILE_ROWS.map((row) => {
          const value =
            row.key === "phone"
              ? profile.phone && profile.phone !== DEFAULT_PHONE
                ? profile.phone
                : phone
              : profile[row.key];

          return (
            <li key={row.key}>
              {editingField === row.key ? (
                <div className="flex items-center gap-2 py-3">
                  <span className="w-32 shrink-0 text-sm font-semibold text-primary">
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
                  onClick={() => startEdit(row.key)}
                  className="flex w-full items-center justify-between gap-4 py-3 text-sm font-semibold text-primary"
                >
                  <span>{row.label}</span>
                  <span className="flex items-center gap-1 text-right text-primary/80">
                    {value}
                    <span className="text-gray-300">›</span>
                  </span>
                </button>
              )}
            </li>
          );
        })}
      </ul>

      <OwnerPropertyReportSection
        tourCount={tourCount}
        reviewCount={reviewCount}
        mannerScore={mannerScore}
      />

      <LogoutButton />
    </div>
  );
}
