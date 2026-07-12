"use client";

// Page: Layout-7.3 — 신청자 목록 (미래주민 ID·프로필)

import { displayProfileField } from "@/lib/application-booking";
import { TEAM_AVATAR_STYLES, teamColorIndex } from "@/lib/team-colors";
import type { AppliedBooking } from "@/types/schedule";

interface ApplicantListSectionProps {
  bookings: AppliedBooking[];
}

function applicantInitial(name: string) {
  const trimmed = name.trim();
  return trimmed ? trimmed.slice(0, 1) : "?";
}

export function ApplicantListSection({ bookings }: ApplicantListSectionProps) {
  if (bookings.length === 0) {
    return (
      <section className="mb-8">
        <h3 className="mb-4 text-base font-extrabold text-primary">신청자</h3>
        <p className="rounded-xl border border-dashed border-gray-200 bg-gray-50 px-4 py-8 text-center text-sm text-gray-500">
          아직 신청자가 없습니다.
        </p>
      </section>
    );
  }

  return (
    <section className="mb-8">
      <h3 className="mb-4 text-base font-extrabold text-primary">
        신청자 ({bookings.length}명)
      </h3>
      <ul className="space-y-3">
        {bookings.map((booking) => {
          const colorIdx = teamColorIndex(booking.teamId);
          const colorClass = TEAM_AVATAR_STYLES[colorIdx];
          const profile = booking.participantProfile;

          return (
            <li
              key={booking.id}
              className="rounded-xl border border-primary/15 bg-white p-4 shadow-sm"
            >
              <div className="mb-3 flex items-center gap-3">
                <div
                  className={[
                    "flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-extrabold text-white",
                    colorClass.split(" ")[0],
                  ].join(" ")}
                >
                  {applicantInitial(booking.participantName)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-extrabold text-gray-900">
                    {booking.participantName}
                  </p>
                  <p className="truncate text-[10px] text-gray-500">
                    신청 ID · {booking.id}
                  </p>
                </div>
              </div>

              <dl className="space-y-2 text-xs">
                <div className="flex justify-between gap-3">
                  <dt className="shrink-0 font-semibold text-gray-500">
                    미래주민 ID
                  </dt>
                  <dd className="text-right font-medium text-gray-900">
                    {booking.applicantId}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="shrink-0 font-semibold text-gray-500">
                    연락처
                  </dt>
                  <dd className="text-right font-medium text-gray-900">
                    {displayProfileField(booking.participantPhone)}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="shrink-0 font-semibold text-gray-500">
                    현 거주지
                  </dt>
                  <dd className="text-right font-medium text-gray-900">
                    {displayProfileField(profile.currentResidence)}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="shrink-0 font-semibold text-gray-500">
                    목표 거주지
                  </dt>
                  <dd className="text-right font-medium text-gray-900">
                    {displayProfileField(profile.targetResidence)}
                  </dd>
                </div>
                {displayProfileField(profile.householdComposition) !== "-" ? (
                  <div className="flex justify-between gap-3">
                    <dt className="shrink-0 font-semibold text-gray-500">
                      세대 구성
                    </dt>
                    <dd className="text-right font-medium text-gray-900">
                      {displayProfileField(profile.householdComposition)}
                    </dd>
                  </div>
                ) : null}
              </dl>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
