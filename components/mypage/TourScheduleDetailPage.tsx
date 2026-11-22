"use client";

// Page: Layout-4.2 — 투어 일정 디테일 (한 계정에서 개설·신청 역할 공존)
// 카드 디테일: 제목·미팅 장소·소개·코스 등

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { AppShell } from "@/components/layout/AppShell";
import { AppLink } from "@/components/ui/AppLink";
import { PageTransition } from "@/components/ui/PageTransition";
import { ApplicantListSection } from "@/components/host/ApplicantListSection";
import { useApplication } from "@/components/providers/ApplicationProvider";
import { getGuestBookingStatus } from "@/lib/booking-status";
import { DEFAULT_HOST_NAME, ROUTES } from "@/lib/constants";
import { formatTourCourse, splitScheduleDate } from "@/lib/host-utils";
import { toPath } from "@/lib/paths";
import {
  popBadge,
  popButton,
  popButtonGhost,
  popCard,
  popEmptyState,
  popSectionTitle,
  popSticker,
} from "@/lib/pop-ui";

const STATUS_LABEL: Record<"pending" | "confirmed" | "completed", string> = {
  pending: "승인 대기",
  confirmed: "확정",
  completed: "완료",
};

function InfoBlock({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  if (!children) return null;
  return (
    <div className="space-y-1">
      <p className="text-[12px] font-semibold text-primary">{label}</p>
      <div className="whitespace-pre-line text-[14px] font-medium leading-relaxed text-soft-black">
        {children}
      </div>
    </div>
  );
}

function TourScheduleDetailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const bookingId = searchParams.get("bookingId") ?? searchParams.get("id");
  const propertyIdParam = searchParams.get("propertyId");
  const scheduleIdParam = searchParams.get("scheduleId");

  const {
    appliedBookings,
    getPropertyById,
    getBookingsForSchedule,
    confirmHostSchedule,
    completeHostSchedule,
    isHydrated,
    isTourCreator,
  } = useApplication();

  if (!isHydrated) {
    return (
      <AppShell>
        <div className="flex-1" aria-hidden />
      </AppShell>
    );
  }

  const myBooking = bookingId
    ? appliedBookings.find((b) => b.id === bookingId)
    : appliedBookings.find(
        (b) =>
          b.propertyId === propertyIdParam &&
          b.scheduleId === scheduleIdParam,
      );

  const propertyId = propertyIdParam ?? myBooking?.propertyId ?? null;
  const scheduleId = scheduleIdParam ?? myBooking?.scheduleId ?? null;
  const property = propertyId ? getPropertyById(propertyId) : undefined;
  const schedule = property?.schedules.find((s) => s.id === scheduleId);

  if (!property || !schedule) {
    return (
      <AppShell>
        <div className="flex flex-1 flex-col items-center justify-center gap-4 py-12 text-center">
          <p className={popEmptyState}>일정을 찾을 수 없어요.</p>
          <AppLink
            href={`${ROUTES.mypage}?view=schedule`}
            className={popButton}
          >
            일정으로
          </AppLink>
        </div>
      </AppShell>
    );
  }

  const guide = property.guideDetail;
  const tourTitle =
    property.oneLineIntro?.trim() ||
    `${property.name} 동네 투어`;
  const courseLine = formatTourCourse(property.tourComponents ?? []);
  const seniorName =
    property.creatorName?.trim() ||
    property.tourMateLabel?.split("/")[0]?.trim() ||
    DEFAULT_HOST_NAME;

  const iOpenedThis = isTourCreator(property.id);
  const iAppliedToThis = Boolean(myBooking);
  const applicants = scheduleId ? getBookingsForSchedule(scheduleId) : [];

  const bookingStatus = myBooking
    ? getGuestBookingStatus(myBooking, [property])
    : null;

  const isAwaitingConfirm = schedule.status === "pending";
  const isReadyToComplete =
    schedule.status === "confirmed" || schedule.status === "host_confirmed";
  const isCompleted = schedule.status === "completed";

  const { date, day } = splitScheduleDate(schedule.dateLabel);
  const scheduleLine = [date, day, schedule.timeRange]
    .filter(Boolean)
    .join(" · ");

  const handleManageAction = () => {
    if (!iOpenedThis || isCompleted) return;
    if (isReadyToComplete) {
      completeHostSchedule(property.id, schedule.id);
      alert("투어가 완료 처리되었습니다.");
      router.push(`${ROUTES.mypage}?view=schedule&tab=opened`);
      return;
    }
    confirmHostSchedule(property.id, schedule.id);
    alert("투어 일정이 확정되었습니다!");
    router.push(`${ROUTES.mypage}?view=schedule&tab=opened`);
  };

  const backHref = iOpenedThis
    ? `${ROUTES.mypage}?view=schedule&tab=opened`
    : `${ROUTES.mypage}?view=schedule`;

  return (
    <AppShell showBottomTabs={false}>
      <PageTransition className="pb-28">
        <div className="mb-5 flex items-center justify-between gap-3">
          <AppLink
            href={backHref}
            className="text-[13px] font-semibold text-muted"
          >
            ← 일정
          </AppLink>
          {bookingStatus ? (
            <span
              className={
                bookingStatus === "confirmed" ? popBadge : popSticker
              }
            >
              {STATUS_LABEL[bookingStatus]}
            </span>
          ) : iOpenedThis ? (
            <span className={popSticker}>
              {isCompleted
                ? "완료"
                : isReadyToComplete
                  ? "확정"
                  : "모집중"}
            </span>
          ) : null}
        </div>

        {/* 투어 카드 디테일 히어로 */}
        <section className={`${popCard} space-y-3 p-5`}>
          <p className="text-[13px] font-bold text-primary">{property.name}</p>
          <h1 className="font-display text-[1.45rem] leading-snug text-soft-black">
            {tourTitle}
          </h1>
          {property.tourDescription?.trim() ? (
            <p className="whitespace-pre-wrap text-[14px] font-medium leading-relaxed text-soft-black/85">
              {property.tourDescription.trim()}
            </p>
          ) : null}
          <p className="text-[13px] font-medium text-muted">{scheduleLine}</p>
          <p className="text-[12px] font-medium text-muted">
            동네 선배 · {seniorName}
          </p>
        </section>

        {/* 만남·소개·코스 */}
        <section className={`${popCard} mt-4 space-y-5 p-5`}>
          <InfoBlock label="미팅 장소">
            {guide.meetingPlace?.trim() || (
              <span className="text-muted">아직 미팅 장소가 없어요.</span>
            )}
          </InfoBlock>

          <InfoBlock label="투어 코스">
            {courseLine || (
              <span className="text-muted">아직 코스가 없어요.</span>
            )}
          </InfoBlock>

          <InfoBlock label="투어 소개">
            {guide.tourCourseGuide?.trim() || null}
          </InfoBlock>

          <InfoBlock label="교통 · 주차">
            {guide.transportationParking?.trim() || null}
          </InfoBlock>

          <InfoBlock label="준비물 · 유의사항">
            {[guide.precautions, guide.hostContact]
              .map((s) => s?.trim())
              .filter(Boolean)
              .join("\n") || null}
          </InfoBlock>
        </section>

        {iAppliedToThis && myBooking ? (
          <section className={`${popCard} mt-4 space-y-2 p-5`}>
            <p className="text-[12px] font-semibold text-primary">내 신청</p>
            <dl className="space-y-2 text-[13px]">
              <div className="flex justify-between gap-3">
                <dt className="text-muted">신청자</dt>
                <dd className="font-semibold text-soft-black">
                  {myBooking.participantName}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">연락처</dt>
                <dd className="font-semibold text-soft-black">
                  {myBooking.participantPhone || "-"}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">신청일</dt>
                <dd className="font-semibold text-soft-black">
                  {myBooking.appliedAt
                    ? new Date(myBooking.appliedAt).toLocaleDateString("ko-KR")
                    : "-"}
                </dd>
              </div>
            </dl>
            <p className="pt-2 text-[13px] font-medium leading-relaxed text-muted">
              {bookingStatus === "pending"
                ? "일정이 확정되면 알려드릴게요. 조금만 기다려 주세요."
                : bookingStatus === "confirmed"
                  ? "투어가 확정됐어요. 위 미팅 장소에서 만나요."
                  : "함께해 주셔서 고마워요."}
            </p>
          </section>
        ) : null}

        {iOpenedThis ? (
          <section className="mt-6">
            <h2 className={`mb-3 ${popSectionTitle}`}>신청 현황</h2>
            <ApplicantListSection bookings={applicants} />
          </section>
        ) : null}

        <div className="mt-6 flex flex-col gap-2">
          {iOpenedThis && !isCompleted ? (
            <AppLink
              href={toPath(ROUTES.hostAdd, { propertyId: property.id })}
              className={`w-full text-center ${popButtonGhost}`}
            >
              투어 수정하기
            </AppLink>
          ) : null}
          <AppLink
            href={toPath(ROUTES.detail, { id: property.id })}
            className={`w-full text-center ${popButtonGhost}`}
          >
            단지 사진 구경하기
          </AppLink>
        </div>

        {iOpenedThis && !isCompleted ? (
          <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-0 right-0 z-30 mx-auto max-w-lg px-5">
            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={handleManageAction}
              className={`flex w-full items-center justify-center py-4 text-base ${popButton}`}
            >
              {isReadyToComplete
                ? "투어 완료"
                : isAwaitingConfirm
                  ? "일정 확정"
                  : "확인"}
            </motion.button>
          </div>
        ) : null}
      </PageTransition>
    </AppShell>
  );
}

export function TourScheduleDetailPage() {
  return (
    <Suspense
      fallback={
        <AppShell>
          <div className="flex-1" />
        </AppShell>
      }
    >
      <TourScheduleDetailContent />
    </Suspense>
  );
}
