"use client";

// Page: Layout-7.2 (Host — Card Detail, wireframe 7.1-2)
// Section 1: 미디어 캐러셀 | 2: 단지 정보 | 3: 투어 모집 헤더 | 4: 일정 카드

import { useSearchParams } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import {
  HostTourScheduleCard,
  HOST_CARD_ACTION_CLASS,
} from "@/components/host/HostTourScheduleCard";
import { HostPropertyMediaCarousel } from "@/components/host/HostPropertyMediaCarousel";
import { HostTourRecruitmentHeader } from "@/components/host/HostTourRecruitmentHeader";
import { useApplication } from "@/components/providers/ApplicationProvider";
import { buildListingMeta } from "@/lib/host-utils";
import { formatConstructionInfo } from "@/lib/apartment-sample";
import { PageTransition } from "@/components/ui/PageTransition";
import { AppLink } from "@/components/ui/AppLink";
import { ROUTES } from "@/lib/constants";
import { toPath } from "@/lib/paths";
import { popButton, popEmptyState } from "@/lib/pop-ui";

export function HostScheduleDetailPage() {
  const searchParams = useSearchParams();
  const propertyId = searchParams.get("id");
  const { getPropertyById, isHydrated, isTourCreator } = useApplication();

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
          <p className="text-sm text-gray-600">투어를 찾을 수 없습니다.</p>
          <AppLink href={ROUTES.home} className={`px-5 py-2.5 ${popButton}`}>
            메인으로
          </AppLink>
        </div>
      </AppShell>
    );
  }

  const scheduleCount = availableSchedules.length;
  const addressLabel = property.address?.trim() || "[ 주소지 ]";
  const canManage = isTourCreator(property.id);

  const confirmHref = (scheduleId: string) =>
    toPath(ROUTES.tourScheduleDetail, {
      propertyId: property.id,
      scheduleId,
    });

  return (
    <AppShell>
      <PageTransition className="pb-4">
        {/* Section 1: Media Carousel */}
        <HostPropertyMediaCarousel
          property={property}
          alt={`${property.name} 단지`}
        />

        {/* Section 2: Apartment Information */}
        <section
          className="mb-6 space-y-1"
          data-section="2"
          aria-label="Section 2 — 단지 정보"
        >
          <h2 className="text-xl font-extrabold text-gray-900">
            {property.name}
          </h2>
          <p className="text-sm text-gray-600">{addressLabel}</p>
          <p className="text-sm text-gray-700">
            {formatConstructionInfo(property)}
          </p>
          {property.creatorName ? (
            <p className="text-xs text-gray-500">
              동네 선배 · {property.creatorName}
            </p>
          ) : null}
        </section>

        {canManage ? (
          <HostTourRecruitmentHeader
            scheduleCount={scheduleCount}
            addHref={toPath(ROUTES.hostAdd, { propertyId: property.id })}
          />
        ) : null}

        {/* Section 4: Tour Schedule Cards */}
        <section data-section="4" aria-label="Section 4 — 투어 일정">
          {scheduleCount === 0 ? (
            <p className={popEmptyState}>
              아직 모집 중인 투어가 없어요.
              <br />
              오른쪽 <span className="font-semibold text-primary">투어 일정 생성</span>
              으로 시작해 보세요.
            </p>
          ) : (
            <div className="flex flex-col gap-2">
              {availableSchedules.map((schedule) => {
                const listing = buildListingMeta(property);
                return (
                  <HostTourScheduleCard
                    key={schedule.id}
                    propertyName={property.name}
                    dateLabel={schedule.dateLabel}
                    timeRange={schedule.timeRange}
                    tourNote={listing.listingNote}
                    action={
                      canManage ? (
                        <AppLink
                          href={confirmHref(schedule.id)}
                          className={HOST_CARD_ACTION_CLASS}
                        >
                          신청 {schedule.enrolledCount}명/{schedule.capacity}명
                        </AppLink>
                      ) : undefined
                    }
                  />
                );
              })}
            </div>
          )}
        </section>
      </PageTransition>
    </AppShell>
  );
}
