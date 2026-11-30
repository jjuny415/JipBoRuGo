"use client";

// Page: Layout-7.4 (My Page 일정 — 내가 연 투어)
// 같은 투어·같은 날은 카드 하나, 시간대만 각각 (신청·삭제도 시간대별)

import { useApplication } from "@/components/providers/ApplicationProvider";
import { useApp } from "@/components/providers/AppProvider";
import { AppLink } from "@/components/ui/AppLink";
import {
  HOST_CARD_ACTION_CLASS,
  HOST_CARD_BADGE_MUTED,
} from "@/components/host/HostTourScheduleCard";
import {
  groupHostTourCardsByPhase,
  type HostDashboardScheduleItem,
} from "@/lib/host-schedule-status";
import { groupByTourDay, splitScheduleDate } from "@/lib/host-utils";
import { ROUTES } from "@/lib/constants";
import { getAuthUserKey } from "@/lib/tour-card";
import { toPath } from "@/lib/paths";
import {
  popButton,
  popCard,
  popEmptyState,
  popPanelSky,
  popSectionTitle,
  popSticker,
} from "@/lib/pop-ui";

function HostDashboardDayCard({
  items,
  onDelete,
}: {
  items: HostDashboardScheduleItem[];
  onDelete: (item: HostDashboardScheduleItem) => void;
}) {
  const head = items[0];
  const { date, day } = splitScheduleDate(head.dateLabel);
  const dateLine = [date, day].filter(Boolean).join(" · ");
  const canEdit = head.tourCardPhase !== "completed";
  const editHref = toPath(ROUTES.hostAdd, { propertyId: head.propertyId });

  return (
    <article className={`${popCard} p-4`}>
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1 space-y-1.5">
          <p className="text-[13px] font-bold leading-snug text-primary">
            {head.propertyName}
          </p>
          {head.listingNote ? (
            <p className="text-[15px] font-bold leading-snug text-soft-black">
              {head.listingNote}
            </p>
          ) : null}
          <p className="text-[12px] font-medium leading-snug text-muted">
            {dateLine}
          </p>
        </div>
        {canEdit ? (
          <AppLink
            href={editHref}
            className="shrink-0 text-[11px] font-semibold text-primary underline underline-offset-2"
          >
            수정
          </AppLink>
        ) : null}
      </div>

      <ul className="mt-3 divide-y divide-soft-black/10 border-t border-soft-black/10">
        {items.map((item) => {
          const detailHref = toPath(ROUTES.tourScheduleDetail, {
            propertyId: item.propertyId,
            scheduleId: item.scheduleId,
          });
          const canDelete =
            item.tourCardPhase === "has_applicants" && item.enrolledCount === 0;

          return (
            <li
              key={item.scheduleId}
              className="flex items-center gap-3 py-2.5 first:pt-3 last:pb-0"
            >
              <AppLink
                href={detailHref}
                className="min-w-0 flex-1 text-[13px] font-semibold leading-snug text-soft-black outline-none"
              >
                {item.timeRange}
              </AppLink>

              <div className="flex shrink-0 flex-col items-end gap-1.5">
                {item.tourCardPhase === "completed" ? (
                  <span className={HOST_CARD_BADGE_MUTED}>투어 완료</span>
                ) : (
                  <AppLink href={detailHref} className={HOST_CARD_ACTION_CLASS}>
                    신청 {item.enrolledCount}명/{item.capacity}명
                  </AppLink>
                )}
                {canDelete ? (
                  <button
                    type="button"
                    onClick={() => onDelete(item)}
                    className="text-[11px] font-semibold text-muted underline underline-offset-2"
                  >
                    삭제
                  </button>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
    </article>
  );
}

function HostDashboardSection({
  title,
  items,
  onDelete,
}: {
  title: string;
  items: HostDashboardScheduleItem[];
  onDelete: (item: HostDashboardScheduleItem) => void;
}) {
  const cards = groupByTourDay(items, (item) => item.propertyId);

  return (
    <section className="mb-6">
      <div className="mb-3 flex items-center gap-2">
        <h3 className={popSectionTitle}>{title}</h3>
        <span className={popSticker}>{cards.length}건</span>
      </div>
      {cards.length === 0 ? (
        <p className={popEmptyState}>일정이 없습니다</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {cards.map((group) => (
            <li
              key={`${group[0].propertyId}|${group[0].dateLabel}|${group[0].scheduleId}`}
            >
              <HostDashboardDayCard items={group} onDelete={onDelete} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function HostScheduleDashboardSection() {
  const {
    registeredProperties,
    isHydrated,
    deleteTourSchedule,
    resetRegistrationDraft,
  } = useApplication();
  const { authUser } = useApp();

  if (!isHydrated) {
    return <div className="flex-1" aria-hidden />;
  }

  const creatorId = getAuthUserKey(authUser);
  const { hasApplicants, approved, completed } = groupHostTourCardsByPhase(
    registeredProperties,
    creatorId,
  );

  const onDelete = (item: HostDashboardScheduleItem) => {
    const result = deleteTourSchedule(item.propertyId, item.scheduleId);
    if (!result.success) {
      alert(result.message);
    }
  };

  if (!creatorId) {
    return (
      <p className={popEmptyState}>
        로그인 후 내가 올린 투어를 확인할 수 있어요.
      </p>
    );
  }

  const totalCount =
    hasApplicants.length + approved.length + completed.length;

  if (totalCount === 0) {
    return (
      <div className="flex flex-col items-center gap-4 py-6 pop-in">
        <div className={`w-full ${popPanelSky}`}>
          <p className="text-[11px] font-extrabold text-primary">
            ✏️ 아직 연 투어가 없어요
          </p>
          <p className="mt-2 text-sm font-extrabold leading-snug text-soft-black">
            내가 살고 있는 우리 단지.
            <br />
            누군가에겐 다음의 목표일 수 있습니다.
          </p>
        </div>
        <AppLink
          href={ROUTES.hostAdd}
          onClick={() => resetRegistrationDraft()}
          className={`px-6 py-3 ${popButton}`}
        >
          ✏️ 투어 만들기
        </AppLink>
      </div>
    );
  }

  return (
    <div className="pb-4">
      <HostDashboardSection
        title={`1. 모집중 ${groupByTourDay(hasApplicants, (i) => i.propertyId).length}건`}
        items={hasApplicants}
        onDelete={onDelete}
      />
      <HostDashboardSection
        title={`2. 승인 완료 ${groupByTourDay(approved, (i) => i.propertyId).length}건`}
        items={approved}
        onDelete={onDelete}
      />
      <HostDashboardSection
        title={`3. 투어 완료 ${groupByTourDay(completed, (i) => i.propertyId).length}건`}
        items={completed}
        onDelete={onDelete}
      />
    </div>
  );
}
