"use client";

// Page: Layout-7.1.2 (Host Mode — List Adding-Time Set)

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useApplication } from "@/components/providers/ApplicationProvider";
import { HostFormShell } from "@/components/host/HostFormShell";
import { formatTime12, formatTimeRange } from "@/lib/host-utils";
import { ROUTES } from "@/lib/constants";
import { toPath } from "@/lib/paths";

const HOURS = [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18];
const MINUTES = [0, 15, 30, 45];

export function HostAddTimePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const propertyId = searchParams.get("propertyId");
  const isExistingProperty = Boolean(propertyId);

  const {
    registrationDraft,
    addDraftTimeSlot,
    removeDraftTimeSlot,
    addSchedulesToProperty,
    getPropertyById,
  } = useApplication();

  const [startHour, setStartHour] = useState(11);
  const [startMinute, setStartMinute] = useState(30);
  const [endHour, setEndHour] = useState(12);
  const [endMinute, setEndMinute] = useState(30);

  const existingProperty = propertyId ? getPropertyById(propertyId) : undefined;
  const draftSlots = registrationDraft.pendingSchedules;
  const displaySlots = isExistingProperty
    ? (existingProperty?.schedules ?? [])
    : draftSlots;

  const handleAddTime = () => {
    const startTotal = startHour * 60 + startMinute;
    const endTotal = endHour * 60 + endMinute;
    if (endTotal <= startTotal) {
      alert("종료 시간은 시작 시간보다 늦어야 합니다.");
      return;
    }

    const dateLabel = "2026-05-30 토요일";
    const slot = {
      dateLabel,
      timeRange: formatTimeRange(
        startHour,
        startMinute,
        endHour,
        endMinute,
      ),
      startHour,
      startMinute,
      endHour,
      endMinute,
      capacity: 5,
    };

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
    }
  };

  const handleRegister = () => {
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
    isExistingProperty && propertyId
      ? toPath(ROUTES.hostDetail, { id: propertyId })
      : ROUTES.hostAdd;

  return (
    <HostFormShell title="임장 시간/장소 설정" closeHref={closeHref}>
      <p className="mb-4 text-center text-sm font-semibold text-primary">
        시작 시간{" "}
        <span className="text-gray-900">
          {formatTime12(startHour, startMinute)}
        </span>
        {" → "}
        종료 시간{" "}
        <span className="text-sky-500">
          {formatTime12(endHour, endMinute)}
        </span>
      </p>

      <div className="mb-4 flex justify-center gap-4 overflow-x-auto">
        <TimeWheel
          label="시"
          values={HOURS}
          selected={startHour}
          onChange={setStartHour}
        />
        <TimeWheel
          label="분"
          values={MINUTES}
          selected={startMinute}
          onChange={setStartMinute}
        />
        <span className="self-center text-gray-400">~</span>
        <TimeWheel
          label="시"
          values={HOURS}
          selected={endHour}
          onChange={setEndHour}
        />
        <TimeWheel
          label="분"
          values={MINUTES}
          selected={endMinute}
          onChange={setEndMinute}
        />
      </div>

      <motion.button
        type="button"
        whileTap={{ scale: 0.98 }}
        onClick={handleAddTime}
        className="mb-6 w-full rounded-xl bg-primary py-3 text-sm font-bold text-white"
      >
        시간 추가하기
      </motion.button>

      <AnimatePresence initial={false}>
        {displaySlots.length > 0 ? (
          <motion.ul
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mb-6 flex flex-wrap gap-2"
          >
            {displaySlots.map((slot, index) => (
              <motion.li
                key={
                  "id" in slot && slot.id
                    ? String(slot.id)
                    : `${slot.timeRange}-${index}`
                }
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 400, damping: 26 }}
                className="rounded-lg border border-primary/50 bg-sky-50 px-3 py-2 text-[10px] font-semibold text-gray-800"
              >
                <p>{slot.dateLabel}</p>
                <p>{slot.timeRange}</p>
                {!isExistingProperty ? (
                  <button
                    type="button"
                    onClick={() => removeDraftTimeSlot(index)}
                    className="mt-1 text-primary underline"
                  >
                    삭제
                  </button>
                ) : null}
              </motion.li>
            ))}
          </motion.ul>
        ) : null}
      </AnimatePresence>

      <button
        type="button"
        className="mb-6 flex w-full items-center justify-between rounded-xl border border-primary/40 bg-white px-4 py-3 text-sm font-semibold text-primary"
      >
        <span>
          미팅 장소 :{" "}
          {registrationDraft.guideDetail.meetingPlace.includes("다온")
            ? "다온부동산 사무실"
            : registrationDraft.guideDetail.meetingPlace}
        </span>
        <span aria-hidden>&gt;</span>
      </button>

      <button
        type="button"
        onClick={handleRegister}
        className="w-full rounded-xl bg-primary py-4 text-base font-extrabold text-white"
      >
        {isExistingProperty ? "완료" : "등록"}
      </button>
    </HostFormShell>
  );
}

function TimeWheel({
  label,
  values,
  selected,
  onChange,
}: {
  label: string;
  values: number[];
  selected: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="shrink-0 text-center">
      <p className="mb-1 text-[10px] text-gray-500">{label}</p>
      <div className="flex max-h-32 flex-col overflow-y-auto rounded-lg border border-gray-200 bg-gray-50">
        {values.map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => onChange(v)}
            className={[
              "px-3 py-1.5 text-sm",
              selected === v
                ? "bg-primary font-bold text-white"
                : "text-gray-500",
            ].join(" ")}
          >
            {v.toString().padStart(2, "0")}
          </button>
        ))}
      </div>
    </div>
  );
}
