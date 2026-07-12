"use client";

// Page: Layout-7.3 (Host Mode — Schedule Detail-Confirm)

import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { AppShell } from "@/components/layout/AppShell";
import { AppLink } from "@/components/ui/AppLink";
import { HostImjangScheduleCard } from "@/components/host/HostImjangScheduleCard";
import { ApplicantListSection } from "@/components/host/ApplicantListSection";
import { useApplication } from "@/components/providers/ApplicationProvider";
import { PageTransition } from "@/components/ui/PageTransition";
import { buildListingMeta } from "@/lib/host-utils";
import { resolveTourCardPhase } from "@/lib/tour-card";
import { ROUTES } from "@/lib/constants";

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
    isTourCreator,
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
  const canManage = isTourCreator(property.id);
  const isAwaitingHost = schedule.status === "pending";
  const isAwaitingOwner = schedule.status === "host_confirmed";
  const isReadyToComplete = schedule.status === "confirmed";
  const isCompleted = schedule.status === "completed";

  const handlePrimaryAction = () => {
    if (!canManage) {
      alert("이 투어를 관리할 권한이 없습니다.");
      return;
    }
    if (isCompleted || isAwaitingOwner) return;

    if (isReadyToComplete) {
      completeHostSchedule(property.id, schedule.id);
      alert("임장이 완료 처리되었습니다.");
      router.push(`${ROUTES.mypage}?view=schedule`);
      return;
    }

    confirmHostSchedule(property.id, schedule.id);
    alert("동네가이드 일정이 확정되었습니다. 집주인 승인을 기다려주세요!");
    router.push(`${ROUTES.mypage}?view=schedule`);
  };

  return (
    <AppShell>
      <PageTransition className="pb-28">
        <h2 className="mb-6 text-lg font-extrabold leading-snug text-primary">
          동네가이드님. {schedule.dateLabel} {schedule.timeRange} 임장 일정을
          {isReadyToComplete
            ? " 완료해주세요!"
            : isAwaitingOwner
              ? " 집주인 승인을 기다려주세요!"
              : " 확정해주세요!"}
        </h2>

        <section className="mb-8">
          <HostImjangScheduleCard
            propertyName={property.name}
            dateLabel={schedule.dateLabel}
            timeRange={schedule.timeRange}
            agencyLabel={listing.agencyLabel}
            tourCourse={listing.unitSummary}
            listingNote={listing.listingNote}
            tourCardPhase={resolveTourCardPhase(schedule)}
            creatorName={property.creatorName}
          />
        </section>

        <ApplicantListSection bookings={bookings} />

        {canManage && !isCompleted && !isAwaitingOwner ? (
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