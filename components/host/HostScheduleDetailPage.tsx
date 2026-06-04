"use client";

// Page: Layout-7.2 (Host Mode 2 - Schedule Detail)

import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { useApplication } from "@/components/providers/ApplicationProvider";
import {
  formatConstructionInfo,
  formatRatio,
} from "@/lib/apartment-sample";
import { PageTransition } from "@/components/ui/PageTransition";
import { AppLink } from "@/components/ui/AppLink";
import { ROUTES } from "@/lib/constants";
import { toPath } from "@/lib/paths";

export function HostScheduleDetailPage() {
  const searchParams = useSearchParams();
  const propertyId = searchParams.get("id");
  const { getPropertyById, isHydrated } = useApplication();

  const property = propertyId ? getPropertyById(propertyId) : undefined;
  const activeSchedules =
    property?.schedules.filter((s) => s.status !== "completed") ?? [];

  if (!isHydrated) {
    return (
      <AppShell>
        <div className="flex-1" aria-hidden />
      </AppShell>
    );
  }

  if (!property) {
    return (
      <AppShell>
        <div className="flex flex-1 flex-col items-center justify-center gap-4 py-12 text-center">
          <p className="text-sm text-gray-600">매물을 찾을 수 없습니다.</p>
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

  const scheduleCount = activeSchedules.length;
  const tourUnitDisplay = property.isTourUnitPrivate
    ? "비공개"
    : property.tourUnit;

  const confirmHref = (scheduleId: string) =>
    toPath(ROUTES.hostScheduleConfirm, {
      propertyId: property.id,
      scheduleId,
    });

  return (
    <AppShell>
      <PageTransition className="pb-4">
        <section className="mb-4">
          <div className="relative mb-3 h-44 w-full overflow-hidden rounded-xl bg-sky-50">
            <Image
              src={property.imageUrl}
              alt={property.name}
              fill
              className="object-cover"
              sizes="(max-width: 512px) 100vw, 512px"
            />
          </div>
          <h2 className="text-xl font-extrabold text-gray-900">
            {property.name}
          </h2>
          <p className="mt-1 text-sm text-gray-600">{property.address}</p>
          <p className="text-sm text-gray-700">
            {formatConstructionInfo(property)}
          </p>
          <p className="text-sm text-gray-600">{formatRatio(property)}</p>
        </section>

        <section>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-base font-extrabold text-primary">
              신청된 임장 일정 {scheduleCount}건
            </h3>
            <AppLink
              href={toPath(ROUTES.hostAddTime, { propertyId: property.id })}
              className="text-3xl font-light text-primary active:scale-95"
              aria-label="일정 추가"
            >
              +
            </AppLink>
          </div>

          {scheduleCount === 0 ? (
            <p className="rounded-xl border border-dashed border-sky-200 py-8 text-center text-sm text-gray-500">
              진행 중인 일정이 없습니다. 완료된 일정은 마이페이지에서
              확인하세요.
            </p>
          ) : (
            <div className="overflow-hidden rounded-xl border border-primary/40">
              <div className="grid grid-cols-[1.1fr_0.9fr_0.7fr_auto] gap-1 border-b border-primary/30 bg-sky-50/80 px-2 py-2 text-[10px] font-bold text-primary">
                <span>시간</span>
                <span>임장물건</span>
                <span>임장손님</span>
                <span className="text-center">상세보기/신청</span>
              </div>
              <ul className="divide-y divide-primary/20">
                {activeSchedules.map((schedule) => {
                  const isConfirmed = schedule.status === "confirmed";
                  const isFull =
                    schedule.enrolledCount >= schedule.capacity;

                  return (
                    <li
                      key={schedule.id}
                      className="grid grid-cols-[1.1fr_0.9fr_0.7fr_auto] items-stretch gap-1 p-2 text-[10px]"
                    >
                      <div className="rounded border border-gray-200 px-2 py-2 leading-snug text-gray-800">
                        <p className="font-semibold">{schedule.dateLabel}</p>
                        <p>{schedule.timeRange}</p>
                      </div>
                      <div className="flex items-center rounded border border-gray-200 px-2 py-2 text-center font-medium text-gray-800">
                        {tourUnitDisplay}
                      </div>
                      <div className="flex items-center justify-center font-bold text-gray-800">
                        {schedule.enrolledCount}/{schedule.capacity}명
                      </div>
                      <div className="flex items-center justify-center">
                        {isConfirmed ? (
                          <AppLink
                            href={confirmHref(schedule.id)}
                            className="flex min-h-[52px] min-w-[72px] flex-col items-center justify-center rounded-lg bg-gray-400 px-2 py-2 text-center text-[10px] font-bold leading-tight text-white active:scale-[0.98]"
                          >
                            확정된 일정
                          </AppLink>
                        ) : isFull ? (
                          <AppLink
                            href={confirmHref(schedule.id)}
                            className="flex min-h-[52px] min-w-[72px] flex-col items-center justify-center rounded-lg bg-primary px-2 py-2 text-center text-[10px] font-bold leading-tight text-white active:scale-[0.98]"
                          >
                            {schedule.capacity}/{schedule.capacity}명
                            <br />
                            일정 확정
                          </AppLink>
                        ) : (
                          <AppLink
                            href={confirmHref(schedule.id)}
                            className="flex min-h-[52px] min-w-[72px] items-center justify-center rounded-lg bg-primary px-2 py-2 text-center text-[10px] font-bold text-white active:scale-[0.98]"
                          >
                            일정 확정
                          </AppLink>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </section>
      </PageTransition>
    </AppShell>
  );
}
