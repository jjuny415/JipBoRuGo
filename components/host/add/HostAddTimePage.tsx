"use client";

// Page: Layout-7.1.2 (Host Mode — List Adding-Time Set)

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useApplication } from "@/components/providers/ApplicationProvider";
import { HostFormShell } from "@/components/host/HostFormShell";
import { TourDateCalendar } from "@/components/host/add/TourDateCalendar";
import { formatTourDateLabel } from "@/lib/calendar";
import { formatTimeRange } from "@/lib/host-utils";
import { sanitizeMeetingPlace } from "@/lib/host-defaults";
import { ROUTES } from "@/lib/constants";
import { toPath } from "@/lib/paths";
import {
  hostActiveTab,
  hostInactiveTab,
  hostInput,
  hostSecondaryBtn,
  hostSectionSubtitle,
  hostSectionTitle,
  hostSoftPanelPadded,
} from "@/lib/host-ui";
import { popButton } from "@/lib/pop-ui";

const HOUR_VALUES = Array.from({ length: 12 }, (_, i) => i + 1); // 1~12
const MINUTE_VALUES = [0, 10, 20, 30, 40, 50];

type Period = "AM" | "PM";

function to24Hour(hour12: number, period: Period) {
  const base = hour12 % 12; // 12 -> 0
  return period === "PM" ? base + 12 : base;
}

function to12Hour(hour24: number) {
  return hour24 % 12 === 0 ? 12 : hour24 % 12;
}

/** 10분 단위로 맞춤 */
function snapMinute(minute: number) {
  const snapped = Math.round(minute / 10) * 10;
  return snapped >= 60 ? 50 : snapped;
}

function addOneHour(hour: number, minute: number) {
  const total = hour * 60 + snapMinute(minute) + 60;
  if (total >= 24 * 60) {
    return { hour: 23, minute: 50 };
  }
  return { hour: Math.floor(total / 60), minute: total % 60 };
}

export function HostAddTimePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const propertyId = searchParams.get("propertyId");
  const fromEdit = searchParams.get("from") === "edit";
  const isExistingProperty = Boolean(propertyId) && !fromEdit;

  const {
    registrationDraft,
    addDraftTimeSlot,
    removeDraftTimeSlot,
    addSchedulesToProperty,
    deleteTourSchedule,
    getPropertyById,
    updateDraftGuideField,
    updateRegistrationDraft,
  } = useApplication();

  const [startHour, setStartHour] = useState(11);
  const [startMinute, setStartMinute] = useState(30);
  const [endHour, setEndHour] = useState(12);
  const [endMinute, setEndMinute] = useState(30);
  const [editingTarget, setEditingTarget] = useState<"start" | "end">("start");
  const [selectedDate, setSelectedDate] = useState(() => startOfToday());
  const [viewYear, setViewYear] = useState(() => new Date().getFullYear());
  const [viewMonth, setViewMonth] = useState(() => new Date().getMonth());
  /** 시작 시간으로 방금 만든 카드 — 다시 고르면 이 카드만 갈아끼운다 */
  const lastAutoKeyRef = useRef<string | null>(null);
  const autoAddTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const skipFirstAutoRef = useRef(true);
  const draftSlotsRef = useRef(registrationDraft.pendingSchedules);
  draftSlotsRef.current = registrationDraft.pendingSchedules;

  useEffect(() => {
    const current = registrationDraft.guideDetail.meetingPlace;
    const sanitized = sanitizeMeetingPlace(current);
    if (sanitized !== current) {
      updateDraftGuideField("meetingPlace", sanitized);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 진입 시 예시 문구 1회 정리
  }, []);

  const existingProperty = propertyId ? getPropertyById(propertyId) : undefined;
  const draftSlots = registrationDraft.pendingSchedules;
  type DisplaySlot =
    | {
        kind: "existing";
        dateLabel: string;
        timeRange: string;
        scheduleId: string;
        propertyId: string;
      }
    | {
        kind: "draft";
        dateLabel: string;
        timeRange: string;
        draftIndex: number;
      };

  const existingSlotViews: DisplaySlot[] = (
    existingProperty?.schedules ?? []
  ).map((slot) => ({
    kind: "existing" as const,
    dateLabel: slot.dateLabel,
    timeRange: slot.timeRange,
    scheduleId: slot.id,
    propertyId: existingProperty!.id,
  }));
  const draftSlotViews: DisplaySlot[] = draftSlots.map((slot, draftIndex) => ({
    kind: "draft" as const,
    dateLabel: slot.dateLabel,
    timeRange: slot.timeRange,
    draftIndex,
  }));
  const displaySlots: DisplaySlot[] = isExistingProperty
    ? existingSlotViews
    : fromEdit
      ? [...existingSlotViews, ...draftSlotViews]
      : draftSlotViews;

  const handleRemoveSlot = (slot: DisplaySlot) => {
    if (slot.kind === "draft") {
      const key = `${slot.dateLabel}|${slot.timeRange}`;
      if (lastAutoKeyRef.current === key) lastAutoKeyRef.current = null;
      removeDraftTimeSlot(slot.draftIndex);
      return;
    }
    const key = `${slot.dateLabel}|${slot.timeRange}`;
    if (lastAutoKeyRef.current === key) lastAutoKeyRef.current = null;
    const result = deleteTourSchedule(slot.propertyId, slot.scheduleId);
    if (!result.success) {
      alert(result.message ?? "이 시간은 지금 지울 수 없어요.");
    }
  };

  const isStart = editingTarget === "start";
  const activeHour = isStart ? startHour : endHour;
  const activeMinute = isStart ? startMinute : endMinute;
  const activePeriod: Period = activeHour >= 12 ? "PM" : "AM";
  const activeHour12 = to12Hour(activeHour);

  const setActiveHour = (next: number) => {
    if (isStart) {
      const end = addOneHour(next, startMinute);
      setStartHour(next);
      setEndHour(end.hour);
      setEndMinute(end.minute);
      return;
    }
    setEndHour(next);
  };

  const setActiveMinute = (next: number) => {
    const minute = snapMinute(next);
    if (isStart) {
      const end = addOneHour(startHour, minute);
      setStartMinute(minute);
      setEndHour(end.hour);
      setEndMinute(end.minute);
      return;
    }
    setEndMinute(minute);
  };

  const handleHour12Change = (hour12: number) =>
    setActiveHour(to24Hour(hour12, activePeriod));
  const handlePeriodChange = (period: Period) =>
    setActiveHour(to24Hour(activeHour12, period));

  const buildSlot = (
    startH: number,
    startM: number,
    endH: number,
    endM: number,
  ) => {
    const dateLabel = formatTourDateLabel(selectedDate);
    return {
      dateLabel,
      timeRange: formatTimeRange(startH, startM, endH, endM),
      startHour: startH,
      startMinute: startM,
      endHour: endH,
      endMinute: endM,
      capacity: 5,
    };
  };

  /** 시작 시간 기준 — 종료 +1시간 카드. 같은 날 직전에 만든 카드는 교체 */
  const commitStartTimeCard = (
    startH: number,
    startM: number,
  ) => {
    const end = addOneHour(startH, startM);
    setEndHour(end.hour);
    setEndMinute(end.minute);

    const slot = buildSlot(startH, startM, end.hour, end.minute);
    const key = `${slot.dateLabel}|${slot.timeRange}`;
    if (lastAutoKeyRef.current === key) return;

    if (isExistingProperty && propertyId) {
      const result = addSchedulesToProperty(propertyId, [slot]);
      if (!result.success) {
        if (result.message && !result.message.includes("겹쳐")) {
          alert(result.message);
        }
        return;
      }
      lastAutoKeyRef.current = key;
      return;
    }

    const currentSlots = draftSlotsRef.current;
    const withoutPrev = lastAutoKeyRef.current
      ? currentSlots.filter(
          (s) => `${s.dateLabel}|${s.timeRange}` !== lastAutoKeyRef.current,
        )
      : currentSlots;

    const overlap = withoutPrev.some(
      (existing) =>
        existing.dateLabel === slot.dateLabel &&
        !(
          existing.endHour * 60 + existing.endMinute <=
            slot.startHour * 60 + slot.startMinute ||
          slot.endHour * 60 + slot.endMinute <=
            existing.startHour * 60 + existing.startMinute
        ),
    );
    if (overlap) {
      alert("시간이 겹쳐요. 다른 시간으로 골라 주세요!");
      return;
    }

    updateRegistrationDraft({ pendingSchedules: [...withoutPrev, slot] });
    lastAutoKeyRef.current = key;
  };

  // 시작 시간을 고르면(스크롤이 멈춘 뒤) 종료 +1시간 카드 자동 생성
  useEffect(() => {
    if (isExistingProperty) return;
    if (editingTarget !== "start") return;
    if (skipFirstAutoRef.current) {
      skipFirstAutoRef.current = false;
      return;
    }
    if (autoAddTimerRef.current) clearTimeout(autoAddTimerRef.current);
    autoAddTimerRef.current = setTimeout(() => {
      commitStartTimeCard(startHour, startMinute);
    }, 450);
    return () => {
      if (autoAddTimerRef.current) clearTimeout(autoAddTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 시작 시각·날짜가 바뀔 때만
  }, [startHour, startMinute, selectedDate, editingTarget, isExistingProperty]);

  const handleAddTime = () => {
    const startTotal = startHour * 60 + startMinute;
    const endTotal = endHour * 60 + endMinute;
    if (endTotal <= startTotal) {
      alert("종료 시간은 시작 시간보다 늦어야 합니다.");
      return;
    }

    const slot = buildSlot(startHour, startMinute, endHour, endMinute);

    if (isExistingProperty && propertyId) {
      const result = addSchedulesToProperty(propertyId, [slot]);
      if (!result.success) {
        alert(result.message);
      }
      return;
    }

    const result = addDraftTimeSlot(slot);
    if (!result.success) {
      alert(result.message);
      return;
    }
    lastAutoKeyRef.current = `${slot.dateLabel}|${slot.timeRange}`;
  };

  const handleRegister = () => {
    if (fromEdit && propertyId) {
      router.push(toPath(ROUTES.hostAdd, { propertyId }));
      return;
    }

    if (isExistingProperty && propertyId) {
      router.push(toPath(ROUTES.hostDetail, { id: propertyId }));
      return;
    }

    if (draftSlots.length === 0) {
      alert("시간을 1개 이상 추가해 주세요.");
      return;
    }
    router.push(ROUTES.hostAdd);
  };

  const closeHref =
    fromEdit && propertyId
      ? toPath(ROUTES.hostAdd, { propertyId })
      : isExistingProperty && propertyId
        ? toPath(ROUTES.hostDetail, { id: propertyId })
        : ROUTES.hostAdd;

  return (
    <HostFormShell title="투어 시간/장소 설정" closeHref={closeHref}>
      <TourDateCalendar
        selectedDate={selectedDate}
        viewYear={viewYear}
        viewMonth={viewMonth}
        onSelectDate={setSelectedDate}
        onViewMonthChange={(year, month) => {
          setViewYear(year);
          setViewMonth(month);
        }}
      />

      <div className="mb-3 grid grid-cols-2 gap-2" data-section="2">
        {(["start", "end"] as const).map((target) => {
          const active = editingTarget === target;
          return (
            <button
              key={target}
              type="button"
              onClick={() => setEditingTarget(target)}
              className={[
                "rounded-xl py-2 text-sm transition-colors",
                active ? hostActiveTab : hostInactiveTab,
              ].join(" ")}
            >
              {target === "start" ? "시작 시간" : "종료 시간"}
            </button>
          );
        })}
      </div>

      <div
        className="mb-4 flex items-stretch justify-center gap-2 rounded-2xl border border-primary/10 bg-gradient-to-b from-sky-soft/60 to-white px-3 py-2"
        data-section="2"
      >
        <div className="mr-1 flex flex-row items-center gap-2">
          {(["AM", "PM"] as const).map((period) => {
            const active = activePeriod === period;
            return (
              <button
                key={period}
                type="button"
                onClick={() => handlePeriodChange(period)}
                className={[
                  "rounded-lg px-3 py-2 text-sm transition-colors",
                  active ? hostActiveTab : hostInactiveTab,
                ].join(" ")}
              >
                {period}
              </button>
            );
          })}
        </div>
        <TimeWheel
          key={`${editingTarget}-hour`}
          values={HOUR_VALUES}
          selected={activeHour12}
          onChange={handleHour12Change}
        />
        <span className="flex items-center text-2xl font-bold text-gray-400">
          :
        </span>
        <TimeWheel
          key={`${editingTarget}-minute`}
          values={MINUTE_VALUES}
          selected={snapMinute(activeMinute)}
          onChange={setActiveMinute}
          pad
        />
      </div>

      {editingTarget === "end" || isExistingProperty ? (
        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          onClick={handleAddTime}
          className={`mb-6 w-full py-3 text-sm ${hostSecondaryBtn}`}
        >
          {editingTarget === "end"
            ? "이 시간으로 카드 만들기"
            : "시간 추가하기"}
        </motion.button>
      ) : (
        <p className="mb-6 text-center text-[12px] font-medium text-muted">
          시작 시간을 고르면 1시간짜리 일정 카드가 생겨요
        </p>
      )}

      <AnimatePresence initial={false}>
        {displaySlots.length > 0 ? (
          <motion.ul
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mb-6 flex flex-wrap gap-2"
            data-section="3"
          >
            {displaySlots.map((slot, index) => (
              <motion.li
                key={`${slot.dateLabel}-${slot.timeRange}-${index}`}
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 400, damping: 26 }}
                className="rounded-lg border border-primary/25 bg-sky-soft/50 px-3 py-2 text-[10px] font-semibold text-gray-800"
              >
                <p>{slot.dateLabel}</p>
                <p>{slot.timeRange}</p>
                <button
                  type="button"
                  onClick={() => handleRemoveSlot(slot)}
                  className="mt-1 text-gray-600 underline"
                >
                  삭제
                </button>
              </motion.li>
            ))}
          </motion.ul>
        ) : null}
      </AnimatePresence>

      <div className="mb-6" data-section="4">
        <label className={`mb-2.5 ${hostSectionTitle}`} htmlFor="meetingPlace">
          미팅 장소
        </label>
        <div className={hostSoftPanelPadded}>
          <p className={`mb-3 ${hostSectionSubtitle}`}>
            만나기 쉬운 장소를 적어 주세요.
          </p>
          <input
            id="meetingPlace"
            type="text"
            value={registrationDraft.guideDetail.meetingPlace}
            onChange={(e) =>
              updateDraftGuideField("meetingPlace", e.target.value)
            }
            placeholder="미팅 장소를 입력하세요"
            className={hostInput}
          />
        </div>
      </div>

      <button
        type="button"
        onClick={handleRegister}
        className={`w-full py-4 text-base ${popButton}`}
      >
        {isExistingProperty ? "완료" : "등록"}
      </button>
    </HostFormShell>
  );
}

function startOfToday() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

const ITEM_HEIGHT = 36; // px
const VISIBLE_ROWS = 5;

function TimeWheel({
  values,
  selected,
  onChange,
  pad = false,
}: {
  values: number[];
  selected: number;
  onChange: (v: number) => void;
  pad?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const selectedIndex = Math.max(0, values.indexOf(selected));

  // 마운트 시 선택 값으로 스크롤 위치 정렬 (key 로 start/end 전환 시 재마운트)
  useEffect(() => {
    const el = containerRef.current;
    if (el) el.scrollTop = selectedIndex * ITEM_HEIGHT;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 마운트 시 1회만 정렬
  }, []);

  const handleScroll = () => {
    const el = containerRef.current;
    if (!el) return;
    const index = Math.round(el.scrollTop / ITEM_HEIGHT);
    const clamped = Math.max(0, Math.min(values.length - 1, index));
    const next = values[clamped];
    if (next !== selected) onChange(next);
  };

  const scrollToValue = (value: number) => {
    const el = containerRef.current;
    if (!el) return;
    el.scrollTo({ top: values.indexOf(value) * ITEM_HEIGHT, behavior: "smooth" });
  };

  const padPx = ((VISIBLE_ROWS - 1) / 2) * ITEM_HEIGHT;

  return (
    <div
      className="relative w-16"
      style={{ height: VISIBLE_ROWS * ITEM_HEIGHT }}
    >
      {/* 중앙 선택 밴드 */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 rounded-lg bg-primary/10"
        style={{ height: ITEM_HEIGHT }}
      />
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="h-full snap-y snap-mandatory overflow-y-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={{ scrollPaddingTop: padPx, scrollPaddingBottom: padPx }}
      >
        <div style={{ height: padPx }} />
        {values.map((value, index) => {
          const distance = Math.abs(index - selectedIndex);
          const tone =
            distance === 0
              ? "text-primary font-bold"
              : distance === 1
                ? "text-gray-400"
                : distance === 2
                  ? "text-gray-300"
                  : "text-gray-200";
          return (
            <button
              key={value}
              type="button"
              onClick={() => scrollToValue(value)}
              className={`flex w-full snap-center items-center justify-center text-xl tabular-nums transition-colors ${tone}`}
              style={{ height: ITEM_HEIGHT }}
            >
              {pad ? value.toString().padStart(2, "0") : value}
            </button>
          );
        })}
        <div style={{ height: padPx }} />
      </div>
    </div>
  );
}
