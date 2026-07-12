"use client";

// Page: Layout-7.1.1 (Host Mode — List Adding)

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { useApplication } from "@/components/providers/ApplicationProvider";
import { HostFormShell } from "@/components/host/HostFormShell";
import { AppLink } from "@/components/ui/AppLink";
import { savePropertyToFirestore } from "@/lib/firebase-properties";
import { ROUTES } from "@/lib/constants";
import {
  calcBuildingAge,
  fetchApartmentDetail,
  fetchApartmentSearch,
  formatSubway,
  toYearMonth,
  type AptSearchResult,
} from "@/lib/apartment-client";

import { TourPlanSelector } from "@/components/host/add/TourPlanSelector";
import {
  hostInput,
  hostSoftPanelPadded,
} from "@/lib/host-ui";

export function HostAddPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const loadedPropertyRef = useRef<string | null>(null);
  const {
    registrationDraft,
    registeredProperties,
    updateRegistrationDraft,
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
      tourComponents: property.tourComponents ?? [],
      imageUrl: property.imageUrl,
      photoUrl: property.photoUrl,
    });
  }, [searchParams, getPropertyById, updateRegistrationDraft]);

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
    updateRegistrationDraft({ searchQuery: apt.kaptName });

    try {
      const detail = await fetchApartmentDetail(apt.kaptCode);
      if (!detail) {
        alert("단지 정보를 불러오지 못했습니다. 다시 시도해 주세요.");
        return;
      }
      const existing = registeredProperties.find(
        (p) => p.kaptCode && p.kaptCode === detail.kaptCode,
      );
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
        tourComponents: existing?.tourComponents?.length
          ? existing.tourComponents
          : registrationDraft.tourComponents,
      });
    } catch (error) {
      console.error("단지 상세정보 적용 실패:", error);
      alert("단지 정보를 불러오지 못했습니다. 다시 시도해 주세요.");
    } finally {
      setDetailLoading(false);
    }
  };

  const timeCount = registrationDraft.pendingSchedules.length;
  const selectedComponents = registrationDraft.tourComponents ?? [];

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

  const handleRegister = async () => {
    if (loading) return;

    const result = finalizePropertyRegistration();
    if (!result.success) {
      alert(result.message);
      return;
    }

    if (!result.property) {
      console.error("매물 데이터가 없어 Firestore에 저장할 수 없습니다.");
      alert("등록 처리 중 오류가 발생했습니다.");
      return;
    }

    setLoading(true);
    try {
      await savePropertyToFirestore(result.property);
      resetRegistrationDraft();
      alert("등록되었습니다");
      router.push(ROUTES.home);
    } catch (error) {
      console.error("Firestore Properties 저장 실패:", error);
      alert("서버 저장에 실패했습니다. 잠시 후 다시 시도해 주세요.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <HostFormShell title="투어 일정 등록" closeHref={ROUTES.home}>
      {/* Section 1: Photo Add */}
      <section className="mb-6" data-section="1">
        <button
          type="button"
          className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-primary/30 bg-sky-soft/40 py-10"
        >
          <span className="text-sm font-semibold text-gray-700">
            사진을 추가해주세요
          </span>
          <span className="text-4xl font-light text-primary/60">+</span>
        </button>
      </section>

      {/* Section 2: Search / API Load */}
      <section className="mb-4" data-section="2">
        <p className="mb-2 text-xs font-medium text-primary/80">
          아파트 단지 검색을 통해 정보를 추가해주세요.
        </p>
        <p className="mb-2 text-[11px] text-gray-400">
          현재 서울 지역 · 200세대 이상 단지만 검색됩니다.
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
            placeholder="아파트 단지명 검색 (일부만 입력해도 됩니다)"
            className="w-full rounded-xl border border-primary/15 bg-white px-4 py-3 text-sm outline-none focus:border-primary/40"
            autoComplete="off"
          />
          {searching || detailLoading ? (
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-gray-400">
              {detailLoading ? "불러오는 중…" : "검색 중…"}
            </span>
          ) : null}

          {showResults && results.length > 0 ? (
            <ul className="absolute z-30 mt-1 max-h-64 w-full overflow-y-auto rounded-xl border border-gray-200 bg-white shadow-lg">
              {results.map((apt) => (
                <li key={apt.kaptCode}>
                  <button
                    type="button"
                    onClick={() => handleSelectApartment(apt)}
                    className="flex w-full flex-col gap-0.5 border-b border-gray-50 px-4 py-2.5 text-left last:border-b-0 hover:bg-sky-50"
                  >
                    <span className="text-sm font-semibold text-gray-900">
                      {apt.kaptName}
                    </span>
                    <span className="text-xs text-gray-500">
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
            <p className="absolute z-30 mt-1 w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-xs text-gray-400 shadow-lg">
              {searchError
                ? "단지 검색 서비스를 일시적으로 사용할 수 없습니다. 잠시 후 다시 시도해 주세요."
                : "검색 결과가 없습니다. (서울 · 200세대 이상)"}
            </p>
          ) : null}
        </div>
      </section>

      <TourPlanSelector
        selected={selectedComponents}
        onChange={handleTourComponentsChange}
      />

      {/* Section 4: Tour Intro */}
      <section className={`mb-4 ${hostSoftPanelPadded}`} data-section="4">
        <label
          className="mb-2 block text-sm font-extrabold text-primary"
          htmlFor="oneLineIntro"
        >
          투어 소개
        </label>
        <input
          id="oneLineIntro"
          type="text"
          value={registrationDraft.oneLineIntro}
          onChange={(e) =>
            updateRegistrationDraft({ oneLineIntro: e.target.value })
          }
          className={hostInput}
        />
      </section>

      {/* Section 5: Time & Meeting Place */}
      <section className="mb-6" data-section="5">
        <AppLink
          href={ROUTES.hostAddTime}
          className={`block p-4 text-center ${hostSoftPanelPadded} transition-colors hover:from-sky-soft active:scale-[0.99]`}
        >
          <span className="text-sm font-extrabold text-primary">
            투어 시간*미팅 장소 설정.
          </span>
          {timeCount > 0 ? (
            <span className="mt-2 block text-xs font-medium text-gray-600">
              {timeCount}개 일정 추가됨
            </span>
          ) : null}
        </AppLink>
      </section>

      <motion.button
        type="button"
        whileTap={loading ? undefined : { scale: 0.98 }}
        onClick={handleRegister}
        disabled={loading}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-4 text-base font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-70"
      >
        {loading ? (
          <>
            <span
              className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"
              aria-hidden
            />
            저장 중...
          </>
        ) : (
          "등록"
        )}
      </motion.button>

      <button
        type="button"
        onClick={() => resetRegistrationDraft()}
        className="mt-3 w-full text-center text-xs text-gray-400 underline"
      >
        입력 초기화
      </button>
    </HostFormShell>
  );
}
