"use client";

// Page: Layout-7.2 (Host Mode — Schedule Detail)

import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { HostImjangScheduleCard } from "@/components/host/HostImjangScheduleCard";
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
  const availableSchedules =
    property?.schedules.filter((s) => s.status === "pending") ?? [];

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

  const scheduleCount = availableSchedules.length;
  const addressLabel = property.address?.trim() || "[ 주소지 ]";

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
          <p className="mt-1 text-sm text-gray-600">{addressLabel}</p>
          <p className="text-sm text-gray-700">
            {formatConstructionInfo(property)}
          </p>
          <p className="text-sm text-gray-600">{formatRatio(property)}</p>
        </section>

        <section>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-base font-extrabold text-primary">
              신청가능한 임장 일정 {scheduleCount}건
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
              신청 가능한 임장 일정이 없습니다.
              <br />
              + 버튼으로 일정을 추가해 주세요.
            </p>
          ) : (
            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
              {availableSchedules.map((schedule) => (
                <HostImjangScheduleCard
                  key={schedule.id}
                  property={property}
                  schedule={schedule}
                  confirmHref={confirmHref(schedule.id)}
                />
              ))}
            </div>
          )}
        </section>
      </PageTransition>
    </AppShell>
  );
}
