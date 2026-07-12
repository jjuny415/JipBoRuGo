"use client";

// Page: Layout-3.2 (Component 1 — 단지 카드) / Layout-3.3 트리거

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, type MouseEvent } from "react";
import { HouseholdSurveyModal } from "@/components/main/HouseholdSurveyModal";
import { useApplication } from "@/components/providers/ApplicationProvider";
import {
  formatConstructionInfo,
  formatUseApprovalDate,
} from "@/lib/apartment-sample";
import { ROUTES } from "@/lib/constants";
import { countPendingSchedules } from "@/lib/host-utils";
import { toPath } from "@/lib/paths";
import type { RegisteredProperty } from "@/types/host-property";

interface PropertyCardProps {
  property: RegisteredProperty;
}

export function PropertyCard({ property }: PropertyCardProps) {
  const router = useRouter();
  const {
    householdSurveyCompleted,
    completeHouseholdSurvey,
    hideGuestProperty,
  } = useApplication();
  const [surveyOpen, setSurveyOpen] = useState(false);

  const scheduleCount = countPendingSchedules(property);
  const addressLabel = property.address?.trim() || "[ 주소지 ]";

  const goToDetail = () => {
    router.push(toPath(ROUTES.detail, { id: property.id }));
  };

  const handleDelete = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    const result = hideGuestProperty(property.id);
    if (!result.success && result.message) {
      window.alert(result.message);
    }
  };

  const handleCardClick = () => {
    if (!householdSurveyCompleted) {
      setSurveyOpen(true);
      return;
    }
    goToDetail();
  };

  const handleSurveySelect = (composition: string) => {
    completeHouseholdSurvey(composition);
    setSurveyOpen(false);
    goToDetail();
  };

  return (
    <>
      <article className="flex overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <button
          type="button"
          onClick={handleCardClick}
          className="flex min-w-0 flex-1 gap-3 p-3 text-left active:bg-gray-50"
        >
          <div className="relative h-28 w-24 shrink-0 overflow-hidden rounded-lg bg-sky-50">
            <Image
              src={property.imageUrl}
              alt={`${property.name} 단지 이미지`}
              fill
              className="object-cover"
              sizes="96px"
            />
          </div>
          <div className="min-w-0 flex-1 space-y-1">
            <h3 className="text-base font-extrabold text-gray-900">
              {property.name}
            </h3>
            <p className="text-xs text-gray-500">{addressLabel}</p>
            <p className="text-xs text-gray-700">
              {formatConstructionInfo(property)}
            </p>
            {property.subwayStation ? (
              <p className="text-xs text-gray-600">
                지하철 {property.subwayStation}
              </p>
            ) : null}
            {property.useApprovalDate ? (
              <p className="text-xs text-gray-500">
                사용승인 {formatUseApprovalDate(property.useApprovalDate)}
              </p>
            ) : null}
            <p className="pt-1 text-xs font-bold text-primary">
              임장 일정 {scheduleCount}건
            </p>
          </div>
        </button>
        <button
          type="button"
          onClick={handleDelete}
          className="shrink-0 self-start p-2 pt-3 text-xl font-light leading-none text-gray-400 active:text-gray-600"
          aria-label="단지 카드 삭제"
        >
          ×
        </button>
      </article>

      <HouseholdSurveyModal
        open={surveyOpen}
        onClose={() => setSurveyOpen(false)}
        onSelect={handleSurveySelect}
      />
    </>
  );
}
