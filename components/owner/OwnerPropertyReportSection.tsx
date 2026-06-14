"use client";

// Page: Layout-9.5 (Owner — 매물 REPORT 차트)

const REPORT_CHART_ITEMS = [
  { label: "곰팡이등", score: 5 },
  { label: "연식", score: 2 },
  { label: "뷰", score: 3 },
  { label: "채광", score: 4 },
  { label: "소음", score: -3 },
  { label: "구조", score: 5 },
] as const;

const CHART_MIN = -4;
const CHART_MAX = 6;

export function OwnerPropertyReportSection({
  tourCount,
  reviewCount,
  mannerScore,
}: {
  tourCount: number;
  reviewCount: number;
  mannerScore: string;
}) {
  return (
    <section className="mb-8">
      <h3 className="mb-4 text-base font-extrabold text-primary">매물 REPORT</h3>

      <div className="mb-8 grid grid-cols-3 gap-3">
        {[
          { value: tourCount, label: "최근 임장 수", color: "bg-sky-500" },
          { value: reviewCount, label: "리뷰", color: "bg-sky-500" },
          { value: mannerScore, label: "매너", color: "bg-sky-900" },
        ].map((item) => (
          <div key={item.label} className="flex flex-col items-center gap-2">
            <div
              className={[
                "flex h-16 w-16 items-center justify-center rounded-full text-lg font-extrabold text-white",
                item.color,
              ].join(" ")}
            >
              {item.value}
            </div>
            <span className="text-[10px] font-semibold text-gray-600">
              {item.label}
            </span>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
        <div className="space-y-3">
          {REPORT_CHART_ITEMS.map((item) => {
            const range = CHART_MAX - CHART_MIN;
            const zeroPos = ((0 - CHART_MIN) / range) * 100;
            const barStart =
              item.score >= 0 ? zeroPos : zeroPos + (item.score / range) * 100;
            const barWidth = (Math.abs(item.score) / range) * 100;

            return (
              <div key={item.label} className="flex items-center gap-2">
                <span className="w-14 shrink-0 text-[10px] font-semibold text-gray-700">
                  {item.label}
                </span>
                <div className="relative h-4 flex-1 rounded bg-gray-100">
                  <div
                    className="absolute top-0 h-full w-px bg-gray-300"
                    style={{ left: `${zeroPos}%` }}
                  />
                  <div
                    className={[
                      "absolute top-0 h-full rounded-sm",
                      item.score >= 0 ? "bg-sky-500" : "bg-sky-700",
                    ].join(" ")}
                    style={{
                      left: `${Math.min(barStart, zeroPos)}%`,
                      width: `${barWidth}%`,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-3 flex justify-between px-14 text-[9px] text-gray-400">
          <span>-4</span>
          <span>-2</span>
          <span>0</span>
          <span>2</span>
          <span>4</span>
          <span>6</span>
        </div>
      </div>
    </section>
  );
}
