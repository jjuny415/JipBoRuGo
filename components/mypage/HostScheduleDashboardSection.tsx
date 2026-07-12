"use client";

// Page: Layout-7.4 (Host Dashboard — Schedule)

import { useApplication } from "@/components/providers/ApplicationProvider";
import { useApp } from "@/components/providers/AppProvider";
import { AppLink } from "@/components/ui/AppLink";
import {
  HostImjangScheduleCard,
  HOST_CARD_ACTION_CLASS,
} from "@/components/host/HostImjangScheduleCard";
import {
  groupHostTourCardsByPhase,
  type HostDashboardScheduleItem,
} from "@/lib/host-schedule-status";
import { ROUTES } from "@/lib/constants";
import { getAuthUserKey } from "@/lib/tour-card";
import { toPath } from "@/lib/paths";

function HostDashboardCard({
  item,
  confirmHref,
  onDelete,
  showDelete,
}: {
  item: HostDashboardScheduleItem;
  confirmHref: string;
  onDelete?: () => void;
  showDelete?: boolean;
}) {
  return (
    <HostImjangScheduleCard
      propertyName={item.propertyName}
      dateLabel={item.dateLabel}
      timeRange={item.timeRange}
      agencyLabel={item.agencyLabel}
      tourCourse={item.unitSummary}
      listingNote={item.listingNote}
      tourCardPhase={item.tourCardPhase}
      creatorName={item.creatorName}
      action={
        item.tourCardPhase === "completed" ? (
          <span className="flex min-h-[56px] w-full flex-col items-center justify-center rounded-lg bg-gray-200 px-1.5 py-2 text-center text-[10px] font-bold leading-tight text-gray-600">
            투어 완료
          </span>
        ) : (
          <AppLink href={confirmHref} className={HOST_CARD_ACTION_CLASS}>
            신청자 현황
            <br />({item.enrolledCount}/{item.capacity}명)
          </AppLink>
        )
      }
      manageAction={
        showDelete && onDelete ? (
          <button
            type="button"
            onClick={onDelete}
            className="w-full rounded-lg border border-gray-200 bg-white px-1 py-1.5 text-[9px] font-bold text-gray-500 active:scale-[0.98]"
          >
            삭제
          </button>
        ) : null
      }
    />
  );
}

function HostDashboardSection({
  title,
  items,
  renderCard,
}: {
  title: string;
  items: HostDashboardScheduleItem[];
  renderCard: (item: HostDashboardScheduleItem) => React.ReactNode;
}) {
  return (
    <section className="mb-6">
      <h3 className="mb-3 text-base font-extrabold text-primary">{title}</h3>
      {items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-sky-100 py-6 text-center text-xs text-gray-400">
          일정이 없습니다
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {items.map((item) => (
            <li key={item.scheduleId}>{renderCard(item)}</li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function HostScheduleDashboardSection() {
  const { registeredProperties, isHydrated, deleteTourSchedule } =
    useApplication();
  const { authUser } = useApp();

  if (!isHydrated) {
    return <div className="flex-1" aria-hidden />;
  }

  const creatorId = getAuthUserKey(authUser);
  const { created, hasApplicants, approved, completed } =
    groupHostTourCardsByPhase(registeredProperties, creatorId);

  const confirmHref = (item: HostDashboardScheduleItem) =>
    toPath(ROUTES.hostScheduleConfirm, {
      propertyId: item.propertyId,
      scheduleId: item.scheduleId,
    });

  const renderCard = (item: HostDashboardScheduleItem) => (
    <HostDashboardCard
      item={item}
      confirmHref={confirmHref(item)}
      showDelete={item.tourCardPhase === "created"}
      onDelete={() => {
        const result = deleteTourSchedule(item.propertyId, item.scheduleId);
        if (!result.success) {
          alert(result.message);
        }
      }}
    />
  );

  if (!creatorId) {
    return (
      <p className="rounded-xl border border-dashed border-sky-100 py-8 text-center text-sm text-gray-500">
        로그인 후 내가 올린 투어를 확인할 수 있어요.
      </p>
    );
  }

  return (
    <div className="pb-4">
      <HostDashboardSection
        title={`1. 생성 완료 ${created.length}건`}
        items={created}
        renderCard={renderCard}
      />
      <HostDashboardSection
        title={`2. 신청 접수 중 ${hasApplicants.length}건`}
        items={hasApplicants}
        renderCard={renderCard}
      />
      <HostDashboardSection
        title={`3. 승인 완료 ${approved.length}건`}
        items={approved}
        renderCard={renderCard}
      />
      <HostDashboardSection
        title={`4. 투어 완료 ${completed.length}건`}
        items={completed}
        renderCard={renderCard}
      />
    </div>
  );
}
