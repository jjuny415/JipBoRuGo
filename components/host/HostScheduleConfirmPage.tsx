"use client";

// Page: Layout-7.3 (Host Mode — Schedule Detail-Confirm)

import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { AppShell } from "@/components/layout/AppShell";
import { AppLink } from "@/components/ui/AppLink";
import { useApplication } from "@/components/providers/ApplicationProvider";
import { PageTransition } from "@/components/ui/PageTransition";
import { buildListingMeta } from "@/lib/host-utils";
import { ROUTES } from "@/lib/constants";
import { TEAM_AVATAR_STYLES, teamColorIndex } from "@/lib/team-colors";

export function HostScheduleConfirmPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const propertyId = searchParams.get("propertyId");
  const scheduleId = searchParams.get("scheduleId");

  const {
    getPropertyById,
    getBookingsForSchedule,
    confirmHostSchedule,
    completeHostSchedule,
    isHydrated,
  } = useApplication();

  const property = propertyId ? getPropertyById(propertyId) : undefined;
  const schedule = property?.schedules.find((s) => s.id === scheduleId);
  const bookings = scheduleId ? getBookingsForSchedule(scheduleId) : [];

  if (!isHydrated) {
    return (
      <AppShell>
        <div className="flex-1" aria-hidden />
      </AppShell>
    );
  }

  if (!property || !schedule) {
    return (
      <AppShell>
        <div className="flex flex-1 flex-col items-center justify-center gap-4 py-12 text-center">
          <p className="text-sm text-gray-600">일정을 찾을 수 없습니다.</p>
          <AppLink
            href={ROUTES.home}
            className="rounded-lg bg-primary px-5 py-2.5 text-sm font-bold text-white"
          >
            메인으로
          </AppLink>
        </div>
      </AppShell>
    );
  }

  const listing = buildListingMeta(property);
  const isAwaitingHost = schedule.status === "pending";
  const isAwaitingOwner = schedule.status === "host_confirmed";
  const isReadyToComplete = schedule.status === "confirmed";
  const isCompleted = schedule.status === "completed";

  const handlePrimaryAction = () => {
    if (isCompleted || isAwaitingOwner) return;

    if (isReadyToComplete) {
      completeHostSchedule(property.id, schedule.id);
      alert("임장이 완료 처리되었습니다.");
      router.push(`${ROUTES.mypage}?view=schedule`);
      return;
    }

    confirmHostSchedule(property.id, schedule.id);
    alert("호스트 일정이 확정되었습니다. 집주인 승인을 기다려주세요!");
    router.push(`${ROUTES.mypage}?view=schedule`);
  };

  const applicants =
    bookings.length > 0
      ? bookings.map((b) => ({
          id: b.id,
          name: b.participantName,
          teamId: b.teamId,
        }))
      : Array.from({ length: schedule.enrolledCount }, (_, i) => ({
          id: `placeholder-${i}`,
          name: "Name",
          teamId: `team-${i % TEAM_AVATAR_STYLES.length}`,
        }));

  return (
    <AppShell>
      <PageTransition className="pb-28">
        <h2 className="mb-6 text-lg font-extrabold leading-snug text-primary">
          호스트님. {schedule.dateLabel} {schedule.timeRange} 임장 일정을
          {isReadyToComplete
            ? " 완료해주세요!"
            : isAwaitingOwner
              ? " 집주인 승인을 기다려주세요!"
              : " 확정해주세요!"}
        </h2>

        <section className="mb-8 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="flex items-stretch gap-3">
            <div className="flex w-14 shrink-0 flex-col items-center justify-center rounded-md bg-primary px-1 py-2 text-center text-[10px] font-extrabold leading-tight text-white">
              <span>{listing.listingType}</span>
              <span>{listing.listingPrice}</span>
            </div>
            <div className="min-w-0 flex-1 space-y-1 text-[11px] leading-snug text-gray-800">
              <p className="font-bold text-gray-900">{schedule.dateLabel}</p>
              <p>{schedule.timeRange}</p>
              <p className="font-semibold">
                {listing.agencyLabel} | {listing.unitSummary}
              </p>
              <p className="text-gray-500">
                &ldquo;{listing.listingNote}&rdquo;
              </p>
            </div>
          </div>
        </section>

        <section className="mb-8">
          <h3 className="mb-4 text-base font-extrabold text-primary">신청자</h3>
          <div className="flex flex-wrap justify-center gap-4">
            {applicants.map((applicant) => {
              const colorIdx = teamColorIndex(applicant.teamId);
              const colorClass = TEAM_AVATAR_STYLES[colorIdx];

              return (
                <div
                  key={applicant.id}
                  className="flex w-20 flex-col items-center gap-1"
                >
                  <div
                    className={[
                      "flex h-16 w-16 items-center justify-center rounded-full text-[10px] font-bold text-white ring-4",
                      colorClass,
                    ].join(" ")}
                  >
                    Photo
                  </div>
                  <p className="text-center text-[10px] font-bold text-primary">
                    {applicant.name}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {!isCompleted && !isAwaitingOwner ? (
          <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-0 right-0 z-30 mx-auto max-w-lg px-5">
            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={handlePrimaryAction}
              className="flex w-full items-center justify-center rounded-xl bg-primary py-4 text-base font-extrabold text-white shadow-lg"
            >
              {isReadyToComplete ? "완료" : "일정 확정"}
            </motion.button>
          </div>
        ) : isAwaitingOwner ? (
          <p className="text-center text-sm font-semibold text-gray-500">
            집주인 승인 대기 중입니다.{" "}
            <AppLink
              href={`${ROUTES.mypage}?view=schedule`}
              className="text-primary underline"
            >
              일정 대시보드
            </AppLink>
            에서 확인하세요.
          </p>
        ) : (
          <p className="text-center text-sm font-semibold text-gray-500">
            완료된 일정입니다.{" "}
            <AppLink href={ROUTES.mypage} className="text-primary underline">
              마이페이지
            </AppLink>
            에서 확인하세요.
          </p>
        )}
      </PageTransition>
    </AppShell>
  );
}
