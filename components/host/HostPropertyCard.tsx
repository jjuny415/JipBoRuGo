// Page: Layout-7.1 (Component 1 — 호스트 단지 카드)

import Image from "next/image";
import { ROUTES } from "@/lib/constants";
import { toPath } from "@/lib/paths";
import { AppLink } from "@/components/ui/AppLink";
import {
  formatConstructionInfo,
  formatRatio,
} from "@/lib/apartment-sample";
import { countPendingSchedules } from "@/lib/host-utils";
import type { RegisteredProperty } from "@/types/host-property";

interface HostPropertyCardProps {
  property: RegisteredProperty;
}

export function HostPropertyCard({ property }: HostPropertyCardProps) {
  const constructionText = formatConstructionInfo(property);
  const ratioText = formatRatio(property);
  const scheduleCount = countPendingSchedules(property);
  const addressLabel = property.address?.trim() || "[ 주소지 ]";

  return (
    <article className="overflow-hidden rounded-xl border-2 border-primary/80 bg-white shadow-sm">
      <AppLink
        href={toPath(ROUTES.hostDetail, { id: property.id })}
        className="flex gap-3 p-3"
      >
        <div className="min-w-0 flex-1 space-y-1.5">
          <h3 className="text-base font-extrabold text-gray-900">
            {property.name}
          </h3>
          <p className="text-xs text-gray-600">{addressLabel}</p>
          <p className="text-xs text-gray-700">{constructionText}</p>
          <p className="text-xs text-gray-600">{ratioText}</p>
          <p className="pt-1 text-xs font-bold text-primary">
            임장 일정 {scheduleCount}건
          </p>
        </div>
        <div className="relative h-28 w-24 shrink-0 overflow-hidden rounded-lg bg-sky-50">
          <Image
            src={property.imageUrl}
            alt={`${property.name} 단지`}
            fill
            className="object-cover"
            sizes="96px"
          />
        </div>
      </AppLink>
    </article>
  );
}
