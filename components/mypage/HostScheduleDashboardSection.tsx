"use client";

// Page: Layout-7.4 (My Page 일정 — 내가 연 투어)

import { useApplication } from "@/components/providers/ApplicationProvider";
import { useApp } from "@/components/providers/AppProvider";
import { AppLink } from "@/components/ui/AppLink";
import {
  HostTourScheduleCard,
  HOST_CARD_ACTION_CLASS,
  HOST_CARD_BADGE_MUTED,
} from "@/components/host/HostTourScheduleCard";
import {
  groupHostTourCardsByPhase,
  type HostDashboardScheduleItem,
} from "@/lib/host-schedule-status";
import { ROUTES } from "@/lib/constants";
import { getAuthUserKey } from "@/lib/tour-card";
import { toPath } from "@/lib/paths";
import {
  popButton,
  popEmptyState,
  popPanelSky,
  popSectionTitle,
  popSticker,
} from "@/lib/pop-ui";

function HostDashboardCard({
  item,
  confirmHref,
  editHref,
  onDelete,
  showDelete,
}: {
  item: HostDashboardScheduleItem;
  confirmHref: string;
  editHref: string;
  onDelete?: () => void;
  showDelete?: boolean;
}) {
  const canEdit = item.tourCardPhase !== "completed";

  return (
    <HostTourScheduleCard
      propertyName={item.propertyName}
      dateLabel={item.dateLabel}
      timeRange={item.timeRange}
      tourNote={item.listingNote}
      href={confirmHref}
      action={
        item.tourCardPhase === "completed" ? (
          <span className={HOST_CARD_BADGE_MUTED}>투어 완료</span>
        ) : (
          <span className={HOST_CARD_ACTION_CLASS}>
            신청 {item.enrolledCount}명/{item.capacity}명
          </span>
        )
      }
      manageAction={
        canEdit || showDelete ? (
          <div className="flex flex-col items-end gap-1.5">
            {canEdit ? (
              <AppLink
                href={editHref}
                className="text-[11px] font-semibold text-primary underline underline-offset-2"
              >
                수정
              </AppLink>
            ) : null}
            {showDelete && onDelete ? (
              <button
                type="button"
                onClick={onDelete}
                className="text-[11px] font-semibold text-muted underline underline-offset-2"
              >
                삭제
              </button>
            ) : null}
          </div>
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
      <div className="mb-3 flex items-center gap-2">
        <h3 className={popSectionTitle}>{title}</h3>
        <span className={popSticker}>{items.length}건</span>
      </div>
      {items.length === 0 ? (
        <p className={popEmptyState}>일정이 없습니다</p>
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

  const detailHref = (item: HostDashboardScheduleItem) =>
    toPath(ROUTES.tourScheduleDetail, {
      propertyId: item.propertyId,
      scheduleId: item.scheduleId,
    });

  const editHref = (item: HostDashboardScheduleItem) =>
    toPath(ROUTES.hostAdd, { propertyId: item.propertyId });

  const renderCard = (item: HostDashboardScheduleItem) => (
    <HostDashboardCard
      item={item}
      confirmHref={detailHref(item)}
      editHref={editHref(item)}
      showDelete={
        item.tourCardPhase === "has_applicants" && item.enrolledCount === 0
      }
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
        title={`1. 모집중 ${hasApplicants.length}건`}
        items={hasApplicants}
        renderCard={renderCard}
      />
      <HostDashboardSection
        title={`2. 승인 완료 ${approved.length}건`}
        items={approved}
        renderCard={renderCard}
      />
      <HostDashboardSection
        title={`3. 투어 완료 ${completed.length}건`}
        items={completed}
        renderCard={renderCard}
      />
    </div>
  );
}
