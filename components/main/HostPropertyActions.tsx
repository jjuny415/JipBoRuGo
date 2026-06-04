"use client";

import { useApp } from "@/components/providers/AppProvider";
import { SAMPLE_MAPO_PROPERTY } from "@/lib/sample-data";

export function HostPropertyActions() {
  const { properties, addSampleProperty, removeProperty } = useApp();
  const hasSample = properties.some((p) => p.id === SAMPLE_MAPO_PROPERTY.id);

  return (
    <div className="mb-3 rounded-xl border border-dashed border-sky-300 bg-sky-50/50 p-4">
      <p className="mb-3 text-sm font-medium text-gray-700">
        호스트 전용 — 마포구 샘플 매물을 List에 추가할 수 있습니다.
      </p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={addSampleProperty}
          disabled={hasSample}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {hasSample ? "매물 추가 완료" : "매물 Add (샘플)"}
        </button>
        {hasSample ? (
          <button
            type="button"
            onClick={() => removeProperty(SAMPLE_MAPO_PROPERTY.id)}
            className="rounded-lg border border-sky-300 bg-white px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-sky-50"
          >
            삭제
          </button>
        ) : null}
      </div>
    </div>
  );
}
