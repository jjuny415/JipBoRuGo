"use client";

// Page: Layout-7.1.2 (Host Mode 2 - Schedule Detail-Confirm)

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useApplication } from "@/components/providers/ApplicationProvider";
import { HostFormShell } from "@/components/host/HostFormShell";
import { GUIDE_FIELD_LABELS } from "@/lib/host-defaults";
import { loadHostGuideTemplates } from "@/lib/storage";
import { ROUTES } from "@/lib/constants";
import { toPath } from "@/lib/paths";
import type { HostGuideField } from "@/types/host-property";

const GUIDE_FIELDS: HostGuideField[] = [
  "transportationParking",
  "meetingPlace",
  "tourCourseGuide",
  "precautions",
  "hostContact",
];

export function HostAddDetailPage() {
  const router = useRouter();
  const {
    registrationDraft,
    updateRegistrationDraft,
    updateDraftGuideField,
    setDraftGuideSaveDefault,
    finalizePropertyRegistration,
  } = useApplication();

  useEffect(() => {
    const templates = loadHostGuideTemplates();
    updateRegistrationDraft({
      guideDetail: templates,
      saveGuideDefaults: {
        transportationParking: true,
        meetingPlace: true,
        tourCourseGuide: true,
        precautions: true,
        hostContact: true,
      },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 마운트 시 localStorage 기본 문구 로드
  }, []);

  const firstSlot = registrationDraft.pendingSchedules[0];
  const scheduleHint = firstSlot
    ? `${firstSlot.dateLabel} ${firstSlot.timeRange}`
    : "선택된 일정";

  const handleRegister = () => {
    const result = finalizePropertyRegistration();
    if (!result.success) {
      alert(result.message);
      return;
    }
    alert("임장 물건 등록이 완료되었습니다!");
    router.push(toPath(ROUTES.hostDetail, { id: result.propertyId }));
  };

  return (
    <HostFormShell title="임장 물건 등록" closeHref={ROUTES.hostAdd}>
      <p className="mb-6 text-sm leading-relaxed text-primary">
        호스트님. {scheduleHint} 임장 일정의 세부 사전 정보들을 입력해주세요!
        임장 게스트들이 사전에 해당 정보를 통해 준비를 할 수 있어요!
      </p>

      <div className="space-y-6">
        {GUIDE_FIELDS.map((field) => (
          <section key={field}>
            <label className="mb-2 block text-sm font-extrabold text-primary">
              {GUIDE_FIELD_LABELS[field].title}
            </label>
            <textarea
              value={registrationDraft.guideDetail[field]}
              onChange={(e) => updateDraftGuideField(field, e.target.value)}
              rows={3}
              className="w-full resize-none rounded-xl bg-gray-200 px-4 py-3 text-sm text-gray-800 outline-none focus:ring-2 focus:ring-primary/40"
            />
            <label className="mt-2 flex cursor-pointer items-center gap-2 text-xs text-gray-700">
              <input
                type="checkbox"
                checked={registrationDraft.saveGuideDefaults[field]}
                onChange={(e) =>
                  setDraftGuideSaveDefault(field, e.target.checked)
                }
                className="accent-primary"
              />
              {GUIDE_FIELD_LABELS[field].checkbox}
            </label>
          </section>
        ))}
      </div>

      <motion.button
        type="button"
        whileTap={{ scale: 0.98 }}
        onClick={handleRegister}
        className="mt-8 w-full rounded-xl bg-primary py-4 text-base font-extrabold text-white"
      >
        등록
      </motion.button>
    </HostFormShell>
  );
}
