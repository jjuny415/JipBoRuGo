"use client";

// Page: Layout-7.1.1 (투어 열기 — 투어 일정 등록)

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { useApplication } from "@/components/providers/ApplicationProvider";
import { HostFormShell } from "@/components/host/HostFormShell";
import { AppLink } from "@/components/ui/AppLink";
import { ROUTES } from "@/lib/constants";
import { toPath } from "@/lib/paths";
import { trackEvent } from "@/lib/analytics";
import {
  calcBuildingAge,
  fetchApartmentDetail,
  fetchApartmentSearch,
  formatSubway,
  toYearMonth,
  type AptSearchResult,
} from "@/lib/apartment-client";
import { refreshApartmentCoverMap } from "@/lib/apartment-photos-store";
import { sanitizeMeetingPlace } from "@/lib/host-defaults";
import { TOUR_IMAGE_PLACEHOLDER } from "@/lib/tour-image";

const MIN_HOUSEHOLDS = 200;

import { TourPlanSelector } from "@/components/host/add/TourPlanSelector";
import {
  hostInput,
  hostSectionSubtitle,
  hostSectionTitle,
  hostSoftPanelPadded,
} from "@/lib/host-ui";
import { popButton, popCard, popSticker } from "@/lib/pop-ui";

export function HostAddPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading] = useState(false);
  const [registerError, setRegisterError] = useState<{
    message: string;
    doneCount: number;
  } | null>(null);
  const [selectError, setSelectError] = useState<string | null>(null);
  const loadedPropertyRef = useRef<string | null>(null);
  const {
    registrationDraft,
    registeredProperties,
    updateRegistrationDraft,
    updateDraftGuideField,
    resetRegistrationDraft,
    finalizePropertyRegistration,
    getPropertyById,
    updatePropertyTourComponents,
  } = useApplication();

  // Section 2 — 공공 API 단지 검색 자동완성
  const [results, setResults] = useState<AptSearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const justSelectedRef = useRef(false);

  const searchQuery = registrationDraft.searchQuery;

  const resolveLinkedPropertyId = (
    kaptCode = registrationDraft.kaptCode,
    editingPropertyId = registrationDraft.editingPropertyId,
  ) => {
    if (editingPropertyId) return editingPropertyId;
    if (!kaptCode) return undefined;
    return registeredProperties.find((p) => p.kaptCode === kaptCode)?.id;
  };

  useEffect(() => {
    const propertyId = searchParams.get("propertyId");
    if (!propertyId || loadedPropertyRef.current === propertyId) return;

    const property = getPropertyById(propertyId);
    if (!property) return;

    loadedPropertyRef.current = propertyId;
    updateRegistrationDraft({
      editingPropertyId: property.id,
      searchQuery: property.name,
      name: property.name,
      address: property.address,
      district: property.district,
      totalHouseholds: property.totalHouseholds,
      constructionYearMonth: property.constructionYearMonth,
      buildingAgeYears: property.buildingAgeYears,
      kaptCode: property.kaptCode,
      subwayStation: property.subwayStation,
      useApprovalDate: property.useApprovalDate,
      oneLineIntro: property.oneLineIntro,
      tourDescription: property.tourDescription ?? "",
      tourComponents: property.tourComponents ?? [],
      tourMateLabel: property.tourMateLabel,
      imageUrl: property.imageUrl,
      photoUrl: property.photoUrl,
      guideDetail: { ...property.guideDetail },
      pendingSchedules: [],
    });
  }, [searchParams, getPropertyById, updateRegistrationDraft]);

  // 예전 예시 문구가 남아 있으면 빈 입력란으로
  useEffect(() => {
    const current = registrationDraft.guideDetail.meetingPlace;
    const sanitized = sanitizeMeetingPlace(current);
    if (sanitized !== current) {
      updateDraftGuideField("meetingPlace", sanitized);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 진입 시 예시 문구 1회 정리
  }, []);

  // 페이지 진입 시 단지 목록을 미리 적재 (검색창 도달 전 캐시 준비)
  useEffect(() => {
    fetch("/api/apartments/warmup").catch(() => {
      // prefetch 실패는 무시 — 실제 검색 시 재시도
    });
  }, []);

  useEffect(() => {
    if (justSelectedRef.current) {
      justSelectedRef.current = false;
      return;
    }

    const trimmed = searchQuery.trim();
    if (trimmed.length < 1) {
      setResults([]);
      setShowResults(false);
      return;
    }

    const controller = new AbortController();
    setSearching(true);
    setSearchError(false);
    const timer = setTimeout(async () => {
      try {
        const items = await fetchApartmentSearch(trimmed, controller.signal);
        setResults(items);
        setShowResults(true);
      } catch (error) {
        if ((error as Error)?.name === "AbortError") return;
        // 공공 API 오류 — 결과 0건과 구분해 표시
        setResults([]);
        setSearchError(true);
        setShowResults(true);
      } finally {
        setSearching(false);
      }
    }, 300);

    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [searchQuery]);

  const handleSelectApartment = async (apt: AptSearchResult) => {
    justSelectedRef.current = true;
    setShowResults(false);
    setResults([]);
    setDetailLoading(true);
    setSelectError(null);
    updateRegistrationDraft({ searchQuery: apt.kaptName });

    try {
      const detail = await fetchApartmentDetail(apt.kaptCode);
      if (!detail) {
        setSelectError("단지 정보를 불러오지 못했습니다. 다시 시도해 주세요.");
        return;
      }
      if (detail.totalHouseholds < MIN_HOUSEHOLDS) {
        setSelectError(
          `200세대 이상 단지만 등록할 수 있습니다. (선택한 단지: ${detail.totalHouseholds.toLocaleString("ko-KR")}세대)`,
        );
        return;
      }
      const existing = registeredProperties.find(
        (p) => p.kaptCode && p.kaptCode === detail.kaptCode,
      );
      const covers = await refreshApartmentCoverMap();
      const adminCover = covers[detail.kaptCode];
      updateRegistrationDraft({
        editingPropertyId: existing?.id,
        kaptCode: detail.kaptCode,
        name: detail.name || apt.kaptName,
        address: detail.roadAddress || detail.address || apt.regionAddress,
        district: apt.regionAddress.split(" ")[1] ?? "",
        totalHouseholds: detail.totalHouseholds,
        constructionYearMonth: toYearMonth(detail.useApprovalDate),
        buildingAgeYears: calcBuildingAge(detail.useApprovalDate),
        useApprovalDate: detail.useApprovalDate,
        subwayStation: formatSubway(detail.subwayStation, detail.subwayLine),
        imageUrl:
          adminCover ||
          existing?.imageUrl ||
          registrationDraft.imageUrl ||
          TOUR_IMAGE_PLACEHOLDER,
        tourComponents: existing?.tourComponents?.length
          ? existing.tourComponents
          : registrationDraft.tourComponents,
      });
    } catch (error) {
      console.error("단지 상세정보 적용 실패:", error);
      setSelectError("단지 정보를 불러오지 못했습니다. 다시 시도해 주세요.");
    } finally {
      setDetailLoading(false);
    }
  };

  const editingPropertyId = registrationDraft.editingPropertyId;
  const editingProperty = editingPropertyId
    ? getPropertyById(editingPropertyId)
    : undefined;
  const existingSchedules = editingProperty?.schedules ?? [];
  const pendingSchedules = registrationDraft.pendingSchedules;
  const timeCount = pendingSchedules.length + existingSchedules.length;
  const selectedComponents = registrationDraft.tourComponents ?? [];
  const hasApartment = Boolean(registrationDraft.name);
  const typedWithoutSelect =
    !hasApartment && searchQuery.trim().length > 0 && !detailLoading;
  const isEditing = Boolean(editingPropertyId);

  const requirements = [
    { label: "단지 선택", done: hasApartment },
    { label: "투어 플랜", done: selectedComponents.length > 0 },
    { label: "투어 시간", done: timeCount > 0 },
  ];
  const doneCount = requirements.filter((r) => r.done).length;
  const visibleRegisterError =
    registerError && registerError.doneCount === doneCount
      ? registerError.message
      : null;

  const handleTourComponentsChange = (tourComponents: string[]) => {
    updateRegistrationDraft({ tourComponents });
    const propertyId = resolveLinkedPropertyId(
      registrationDraft.kaptCode,
      registrationDraft.editingPropertyId,
    );
    if (propertyId) {
      updatePropertyTourComponents(propertyId, tourComponents);
    }
  };

  const handleRegister = () => {
    if (loading) return;

    const result = finalizePropertyRegistration();
    if (!result.success) {
      setRegisterError({
        message: result.message ?? "입력 내용을 확인해 주세요.",
        doneCount,
      });
      return;
    }

    if (!result.property) {
      console.error("투어 데이터가 없어 Firestore에 저장할 수 없습니다.");
      setRegisterError({ message: "등록 처리 중 오류가 발생했습니다.", doneCount });
      return;
    }

    setRegisterError(null);
    const property = result.property;
    resetRegistrationDraft();
    trackEvent(
      "host_property_create",
      {
        propertyId: property.id,
        propertyName: property.name,
        district: property.district,
      },
      "host",
    );
    alert(isEditing ? "수정되었습니다" : "등록되었습니다");
    router.push(
      isEditing ? `${ROUTES.mypage}?view=schedule&tab=opened` : ROUTES.home,
    );
  };

  return (
    <HostFormShell
      title={isEditing ? "투어 수정" : "투어 일정 등록"}
      closeHref={
        isEditing ? `${ROUTES.mypage}?view=schedule&tab=opened` : ROUTES.home
      }
    >
      <section className="mb-6 pop-in" data-section="2">
        <h3 className={`mb-2.5 ${hostSectionTitle}`}>단지 검색</h3>
        <div className={hostSoftPanelPadded}>
          <p className={`mb-3 ${hostSectionSubtitle}`}>
            서울 지역 단지를 찾아 선택해 주세요. 200세대 이상인지 함께
            확인해요.
          </p>
          <div className="relative">
            <input
              type="search"
              value={registrationDraft.searchQuery}
              onChange={(e) =>
                updateRegistrationDraft({ searchQuery: e.target.value })
              }
              onFocus={() => {
                if (results.length > 0) setShowResults(true);
              }}
              placeholder="아파트 단지명 검색"
              className={hostInput}
              autoComplete="off"
            />
            {searching || detailLoading ? (
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[12px] font-medium text-muted">
                {detailLoading ? "불러오는 중…" : "검색 중…"}
              </span>
            ) : null}

            {showResults && results.length > 0 ? (
              <ul
                className={`absolute z-30 mt-2 max-h-64 w-full overflow-y-auto p-0 ${popCard}`}
              >
                {results.map((apt) => (
                  <li key={apt.kaptCode}>
                    <button
                      type="button"
                      onClick={() => handleSelectApartment(apt)}
                      className="flex w-full flex-col gap-0.5 border-b border-primary/5 px-4 py-3 text-left last:border-b-0 hover:bg-sky-soft/50"
                    >
                      <span className="text-sm font-semibold text-soft-black">
                        {apt.kaptName}
                      </span>
                      <span className="text-[12px] font-medium text-muted">
                        {apt.regionAddress}
                        {apt.totalHouseholds > 0
                          ? ` · ${apt.totalHouseholds.toLocaleString("ko-KR")}세대`
                          : ""}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}

            {showResults &&
            !searching &&
            results.length === 0 &&
            searchQuery.trim().length > 0 ? (
              <p
                className={`absolute z-30 mt-2 w-full px-4 py-3 text-[13px] font-medium text-muted ${popCard}`}
              >
                {searchError
                  ? "단지 검색을 잠시 쓸 수 없어요. 조금 뒤에 다시 시도해 주세요."
                  : "검색 결과가 없어요. (서울 지역)"}
              </p>
            ) : null}
          </div>

          {hasApartment ? (
            <div className="mt-3 rounded-[1.25rem] bg-white/80 px-4 py-3 shadow-[0_4px_14px_rgba(255,90,31,0.06)]">
              <span className={popSticker}>✓ 선택된 단지</span>
              <p className="mt-2 font-display text-[1.15rem] leading-snug text-soft-black">
                {registrationDraft.name}
              </p>
              <p className="mt-1 text-[12px] font-medium text-muted">
                {registrationDraft.address}
                {registrationDraft.totalHouseholds > 0
                  ? ` · ${registrationDraft.totalHouseholds.toLocaleString("ko-KR")}세대`
                  : ""}
              </p>
            </div>
          ) : selectError ? (
            <p className="mt-3 text-[12px] font-semibold text-red-500" role="alert">
              {selectError}
            </p>
          ) : typedWithoutSelect && !showResults ? (
            <p className="mt-3 text-[12px] font-semibold text-primary">
              검색 결과에서 단지를 눌러 선택해 주세요.
            </p>
          ) : null}
        </div>
      </section>

      <TourPlanSelector
        selected={selectedComponents}
        onChange={handleTourComponentsChange}
      />

      <section className="mb-6 pop-in" data-section="4">
        <h3 className={`mb-2.5 ${hostSectionTitle}`}>투어 제목 · 설명</h3>
        <div className={`${hostSoftPanelPadded} space-y-5`}>
          <div>
            <label
              className={`mb-2 block text-[13px] font-bold text-primary`}
              htmlFor="oneLineIntro"
            >
              투어 제목
            </label>
            <p className={`mb-3 ${hostSectionSubtitle}`}>
              어떤 삶을 구경시켜줄지, 한 줄로 적어 주세요.
            </p>
            <input
              id="oneLineIntro"
              type="text"
              value={registrationDraft.oneLineIntro}
              onChange={(e) =>
                updateRegistrationDraft({ oneLineIntro: e.target.value })
              }
              placeholder="아이 키우기에 너무 좋아요! 등하원 학원가 위주 투어해드려요!"
              className={hostInput}
            />
          </div>

          <div>
            <label
              className={`mb-2 block text-[13px] font-bold text-primary`}
              htmlFor="tourDescription"
            >
              투어 설명
            </label>
            <p className={`mb-3 ${hostSectionSubtitle}`}>
              투어와 관련된 내용을 자유롭게 적어주세요! 주의 및 참고사항 등.
            </p>
            <textarea
              id="tourDescription"
              rows={4}
              value={registrationDraft.tourDescription ?? ""}
              onChange={(e) =>
                updateRegistrationDraft({ tourDescription: e.target.value })
              }
              placeholder="예) 편한 신발이 좋아요. 단지 안은 사진 찍어도 되지만, 이웃 집은 양해 부탁드려요."
              className={`${hostInput} min-h-[7.5rem] resize-y leading-relaxed`}
            />
          </div>
        </div>
      </section>

      <section className="mb-6 pop-in" data-section="5">
        <h3 className={`mb-2.5 ${hostSectionTitle}`}>투어 시간 · 미팅 장소</h3>
        <div className={hostSoftPanelPadded}>
          <p className={`mb-3 ${hostSectionSubtitle}`}>
            언제, 어디서 만날지 정해 주세요.
          </p>

          <div className="mb-3 space-y-3 rounded-[1.25rem] bg-white/80 px-4 py-3.5 shadow-[0_4px_14px_rgba(255,90,31,0.06)]">
            <div>
              <label
                htmlFor="host-add-meeting-place"
                className="text-[12px] font-semibold text-primary"
              >
                미팅 장소
              </label>
              <input
                id="host-add-meeting-place"
                type="text"
                value={registrationDraft.guideDetail.meetingPlace}
                onChange={(e) =>
                  updateDraftGuideField("meetingPlace", e.target.value)
                }
                placeholder="만날 장소를 적어 주세요"
                className={`${hostInput} mt-1.5`}
              />
            </div>

            {timeCount > 0 ? (
              <div>
                <p className="text-[12px] font-semibold text-primary">
                  투어 일정
                </p>
                <ul className="mt-1.5 space-y-1.5">
                  {existingSchedules.map((slot, index) => (
                    <li
                      key={slot.id}
                      className="text-[14px] font-medium leading-snug text-soft-black"
                    >
                      <span className="text-muted">{index + 1}. </span>
                      {slot.dateLabel}
                      <span className="mx-1 text-muted">·</span>
                      {slot.timeRange}
                    </li>
                  ))}
                  {pendingSchedules.map((slot, index) => (
                    <li
                      key={`pending-${slot.dateLabel}-${slot.timeRange}-${index}`}
                      className="text-[14px] font-medium leading-snug text-soft-black"
                    >
                      <span className="text-muted">
                        {existingSchedules.length + index + 1}.{" "}
                      </span>
                      {slot.dateLabel}
                      <span className="mx-1 text-muted">·</span>
                      {slot.timeRange}
                      <span className="ml-1 text-[12px] font-semibold text-primary">
                        (추가 예정)
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="text-[13px] font-medium text-muted">
                아직 일정이 없어요.
              </p>
            )}
          </div>

          <AppLink
            href={
              editingPropertyId
                ? toPath(ROUTES.hostAddTime, {
                    propertyId: editingPropertyId,
                    from: "edit",
                  })
                : ROUTES.hostAddTime
            }
            className="block rounded-[1.25rem] bg-white/80 px-4 py-3.5 text-center shadow-[0_4px_14px_rgba(255,90,31,0.06)] transition-transform active:scale-[0.99]"
          >
            <span className="text-sm font-bold text-primary">
              {timeCount > 0 ? "일정 · 장소 수정하기" : "일정 추가하기"}
            </span>
          </AppLink>
        </div>
      </section>

      <motion.button
        type="button"
        whileTap={loading ? undefined : { scale: 0.98 }}
        onClick={handleRegister}
        disabled={loading}
        className={`flex w-full items-center justify-center gap-2 py-4 text-base disabled:cursor-not-allowed disabled:opacity-70 ${popButton}`}
      >
        {loading ? (
          <>
            <span
              className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"
              aria-hidden
            />
            저장 중...
          </>
        ) : isEditing ? (
          "수정 저장"
        ) : (
          "등록"
        )}
      </motion.button>

      {visibleRegisterError ? (
        <p
          className="mt-2 text-center text-[13px] font-semibold text-red-500"
          role="alert"
        >
          {visibleRegisterError}
        </p>
      ) : null}

      <button
        type="button"
        onClick={() => resetRegistrationDraft()}
        className="mt-3 w-full text-center text-[12px] text-muted underline"
      >
        입력 초기화
      </button>
    </HostFormShell>
  );
}
