"use client";

// Page: Layout-7.3 (Host Mode 2 - Schedule Detail-Confirm)

import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { AppShell } from "@/components/layout/AppShell";
import { AppLink } from "@/components/ui/AppLink";
import { useApplication } from "@/components/providers/ApplicationProvider";
import { PageTransition } from "@/components/ui/PageTransition";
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

  const tourUnitDisplay = property.isTourUnitPrivate
    ? "비공개"
    : property.tourUnit;
  const isConfirmed = schedule.status === "confirmed";
  const isCompleted = schedule.status === "completed";

  const handlePrimaryAction = () => {
    if (isCompleted) return;

    if (isConfirmed) {
      completeHostSchedule(property.id, schedule.id);
      alert("임장이 완료 처리되었습니다.");
      router.push(ROUTES.mypage);
      return;
    }

    confirmHostSchedule(property.id, schedule.id);
    alert("임장 일정이 확정되었습니다.");
  };

  const guestProfiles =
    bookings.length > 0
      ? bookings.map((b) => ({
          id: b.id,
          name: b.participantName,
          purpose: b.participantProfile.purpose,
        }))
      : Array.from({ length: schedule.enrolledCount }, (_, i) => ({
          id: `placeholder-${i}`,
          name: `게스트 ${i + 1}`,
          purpose: "-",
        }));

  return (
    <AppShell>
      <PageTransition className="pb-28">
        <h2 className="mb-6 text-lg font-extrabold leading-snug text-primary">
          호스트님, {schedule.dateLabel} {schedule.timeRange} 임장 일정을
          {isConfirmed ? " 완료해주세요!" : " 확정해주세요!"}
        </h2>

        <section className="mb-6">
          <h3 className="mb-3 text-base font-extrabold text-primary">
            임장 손님 LIST
          </h3>
          <div className="overflow-hidden rounded-xl border border-primary/40">
            <div className="grid grid-cols-[1.1fr_0.9fr_0.7fr] gap-1 border-b border-primary/30 bg-sky-50/80 px-2 py-2 text-[10px] font-bold text-primary">
              <span>시간</span>
              <span>임장물건</span>
              <span>임장손님</span>
            </div>
            <div className="grid grid-cols-[1.1fr_0.9fr_0.7fr] gap-1 p-2 text-[10px]">
              <div className="rounded border border-primary/50 px-2 py-2 leading-snug text-gray-800">
                <p className="font-semibold">{schedule.dateLabel}</p>
                <p>{schedule.timeRange}</p>
              </div>
              <div className="flex items-center rounded border border-primary/50 px-2 py-2 text-center font-medium text-gray-800">
                {tourUnitDisplay}
              </div>
              <div className="flex items-center justify-center rounded border border-primary/50 font-bold text-gray-800">
                {schedule.enrolledCount}/{schedule.capacity}명
              </div>
            </div>
          </div>
        </section>

        <section className="mb-8">
          <div className="flex gap-3 overflow-x-auto pb-2">
            {guestProfiles.map((guest) => (
              <div
                key={guest.id}
                className="flex w-20 shrink-0 flex-col items-center gap-1"
              >
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/90 text-[10px] font-bold text-white">
                  Photo
                </div>
                <p className="text-center text-[10px] font-bold text-gray-800">
                  {guest.name}
                </p>
                {guest.purpose !== "-" ? (
                  <p className="line-clamp-2 text-center text-[9px] text-gray-500">
                    {guest.purpose}
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        </section>

        {!isCompleted ? (
          <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-0 right-0 z-30 mx-auto max-w-lg px-5">
            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={handlePrimaryAction}
              className="flex w-full items-center justify-center rounded-xl bg-primary py-4 text-base font-extrabold text-white shadow-lg"
            >
              {isConfirmed ? "완료" : "일정 확정"}
            </motion.button>
          </div>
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
