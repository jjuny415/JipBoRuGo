// Page: Layout-4 (Guest-Imjang List) — 단지 정보

import {
  formatConstructionInfo,
} from "@/lib/apartment-sample";
import { getTourCourseDisplay } from "@/lib/host-utils";
import type { RegisteredProperty } from "@/types/host-property";

interface ApartmentInfoSectionProps {
  property: RegisteredProperty;
}

function formatYearMonth(ym: string) {
  const [year, month] = ym.split("-");
  return `${year}년 ${month}월`;
}

export function ApartmentInfoSection({ property }: ApartmentInfoSectionProps) {
  const tourCourseDisplay = getTourCourseDisplay(property);

  return (
    <section className="mb-6 space-y-2 text-sm text-gray-800">
      <p className="font-medium text-gray-600">{property.address}</p>
      <p>{formatConstructionInfo(property)}</p>
      <dl className="mt-4 space-y-2 rounded-xl border border-primary/30 bg-white p-4">
        <InfoRow
          label="세대수"
          value={`${property.totalHouseholds.toLocaleString("ko-KR")}세대`}
        />
        <InfoRow
          label="준공년월"
          value={formatYearMonth(property.constructionYearMonth)}
        />
        <InfoRow label="투어코스" value={tourCourseDisplay} />
        <InfoRow label="동네가이드" value={property.tourMateLabel} />
      </dl>
    </section>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-3 text-sm">
      <dt className="w-20 shrink-0 font-bold text-primary">{label}</dt>
      <dd className="font-medium text-gray-800">{value}</dd>
    </div>
  );
}
