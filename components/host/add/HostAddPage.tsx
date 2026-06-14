"use client";

// Page: Layout-7.1.1 (Host Mode — List Adding)

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useApplication } from "@/components/providers/ApplicationProvider";
import { HostFormShell } from "@/components/host/HostFormShell";
import { AppLink } from "@/components/ui/AppLink";
import { ROUTES } from "@/lib/constants";

export function HostAddPage() {
  const router = useRouter();
  const {
    registrationDraft,
    updateRegistrationDraft,
    applyMockSearchResult,
    resetRegistrationDraft,
  } = useApplication();

  const [editingIntro, setEditingIntro] = useState(false);

  const hasSearchResult = Boolean(registrationDraft.name);
  const timeCount = registrationDraft.pendingSchedules.length;

  const handleNext = () => {
    if (!hasSearchResult) {
      alert("아파트 단지를 검색해 주세요.");
      return;
    }
    if (!registrationDraft.tourUnit.trim()) {
      alert("임장물건을 입력해 주세요.");
      return;
    }
    if (timeCount === 0) {
      alert("임장 시간을 1개 이상 추가해 주세요.");
      return;
    }
    router.push(ROUTES.hostAddDetail);
  };

  return (
    <HostFormShell title="임장 물건 등록" closeHref={ROUTES.home}>
      {/* Section 1: Photo Add */}
      <section className="mb-6" data-section="1">
        <button
          type="button"
          className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-primary py-10"
        >
          <span className="text-sm font-semibold text-primary">
            사진을 추가해주세요
          </span>
          <span className="text-4xl font-light text-primary">+</span>
        </button>
      </section>

      {/* Section 2: Search / API Load */}
      <section className="mb-4" data-section="2">
        <p className="mb-2 text-xs font-medium text-primary">
          아파트 단지 검색을 통해 정보를 추가해주세요.
        </p>
        <input
          type="search"
          value={registrationDraft.searchQuery}
          onChange={(e) =>
            updateRegistrationDraft({ searchQuery: e.target.value })
          }
          onKeyDown={(e) => {
            if (e.key === "Enter") applyMockSearchResult();
          }}
          placeholder="아파트 단지명 검색"
          className="w-full rounded-xl border border-gray-300 bg-gray-100 px-4 py-3 text-sm outline-none focus:border-primary"
        />
        <button
          type="button"
          onClick={applyMockSearchResult}
          className="mt-2 text-xs font-semibold text-primary underline"
        >
          검색 (샘플: 마포프레스티지자이)
        </button>
      </section>

      {/* Section 3: Search Result */}
      {hasSearchResult ? (
        <section
          className="mb-4 rounded-xl bg-primary p-4 text-white"
          data-section="3"
        >
          <p className="text-lg font-extrabold">{registrationDraft.name}</p>
          <p className="mt-2 text-sm">
            세대수 :{" "}
            {registrationDraft.totalHouseholds.toLocaleString("ko-KR")}세대
          </p>
          <p className="text-sm">주소 : {registrationDraft.address}</p>
          <p className="text-sm">
            준공년월 :{" "}
            {registrationDraft.constructionYearMonth.replace("-", "년 ")}월
          </p>
        </section>
      ) : null}

      {/* Section 4: Input Detail */}
      <section
        className="mb-4 rounded-xl bg-primary p-4 text-white"
        data-section="4"
      >
        <div className="flex flex-wrap items-center gap-2">
          <label className="text-sm font-semibold" htmlFor="tourUnit">
            임장물건 :
          </label>
          <input
            id="tourUnit"
            type="text"
            value={registrationDraft.tourUnit}
            onChange={(e) =>
              updateRegistrationDraft({ tourUnit: e.target.value })
            }
            placeholder="302동 1404호"
            className="min-w-0 flex-1 rounded bg-white/20 px-2 py-1 text-sm text-white placeholder:text-white/60 outline-none"
          />
          <label className="flex items-center gap-1 text-xs">
            <input
              type="checkbox"
              checked={registrationDraft.isTourUnitPrivate}
              onChange={(e) =>
                updateRegistrationDraft({
                  isTourUnitPrivate: e.target.checked,
                })
              }
              className="accent-white"
            />
            비공개
          </label>
        </div>
        <p className="mt-3 text-sm">
          임장메이트 : {registrationDraft.tourMateLabel}
        </p>
      </section>

      {/* Section 5: Tag */}
      <section className="mb-4 rounded-xl bg-primary p-4 text-white" data-section="5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-semibold">한 줄 소개</span>
          {editingIntro ? (
            <input
              type="text"
              value={registrationDraft.oneLineIntro}
              onChange={(e) =>
                updateRegistrationDraft({ oneLineIntro: e.target.value })
              }
              onBlur={() => setEditingIntro(false)}
              onKeyDown={(e) => {
                if (e.key === "Enter") setEditingIntro(false);
              }}
              autoFocus
              className="min-w-0 flex-1 rounded bg-white/20 px-2 py-1 text-right text-sm outline-none"
            />
          ) : (
            <button
              type="button"
              onClick={() => setEditingIntro(true)}
              className="text-sm font-semibold"
            >
              {registrationDraft.oneLineIntro} &gt;
            </button>
          )}
        </div>
      </section>

      {/* Section 6: Time Set */}
      <section className="mb-6" data-section="6">
        <AppLink
          href={ROUTES.hostAddTime}
          className="block rounded-xl bg-primary p-4 text-center text-sm font-bold text-white transition-opacity hover:opacity-90"
        >
          임장 시간/장소 선택
          {timeCount > 0 ? (
            <span className="mt-1 block text-xs font-normal opacity-90">
              {timeCount}개 일정 추가됨
            </span>
          ) : null}
        </AppLink>
      </section>

      <button
        type="button"
        onClick={handleNext}
        className="w-full rounded-xl bg-primary py-4 text-base font-extrabold text-white"
      >
        다음
      </button>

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
