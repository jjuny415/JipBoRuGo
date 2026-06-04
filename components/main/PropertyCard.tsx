// Page: Layout-3 (메인 페이지) / Layout-4 연동



import Image from "next/image";

import { ROUTES } from "@/lib/constants";

import { toPath } from "@/lib/paths";

import { AppLink } from "@/components/ui/AppLink";

import type { RegisteredProperty } from "@/types/host-property";



interface PropertyCardProps {

  property: RegisteredProperty;

}



export function PropertyCard({ property }: PropertyCardProps) {

  const hasOpenSchedule = property.schedules.some(

    (s) => s.status !== "confirmed" && s.enrolledCount < s.capacity,

  );



  return (

    <article className="overflow-hidden rounded-xl border-2 border-primary/80 bg-white shadow-sm">

      <AppLink

        href={toPath(ROUTES.detail, { id: property.id })}

        className="flex gap-3 p-3"

      >

        <div className="min-w-0 flex-1 space-y-2">

          <div className="flex flex-wrap items-center gap-2">

            <h3 className="text-base font-extrabold text-gray-900">

              {property.name}

            </h3>

            {hasOpenSchedule ? (

              <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-bold text-sky-700">

                참여자 모집 중

              </span>

            ) : null}

          </div>

          <dl className="space-y-1 text-xs text-gray-700">

            <div className="flex gap-2">

              <dt className="shrink-0 font-semibold text-gray-500">세대수</dt>

              <dd>{property.totalHouseholds.toLocaleString("ko-KR")}세대</dd>

            </div>

            <div className="flex gap-2">

              <dt className="shrink-0 font-semibold text-gray-500">준공년월</dt>

              <dd>

                {property.constructionYearMonth.replace("-", "년 ")}월

              </dd>

            </div>

            {!property.isTourUnitPrivate ? (

              <div className="flex gap-2">

                <dt className="shrink-0 font-semibold text-gray-500">

                  임장물건

                </dt>

                <dd>{property.tourUnit}</dd>

              </div>

            ) : null}

            <div className="flex gap-2">

              <dt className="shrink-0 font-semibold text-gray-500">

                임장메이트

              </dt>

              <dd>{property.tourMateLabel}</dd>

            </div>

          </dl>

        </div>

        <div className="relative h-28 w-24 shrink-0 overflow-hidden rounded-lg bg-sky-50">

          <Image

            src={property.imageUrl}

            alt={`${property.name} 단지 이미지`}

            fill

            className="object-cover"

            sizes="96px"

          />

        </div>

      </AppLink>

    </article>

  );

}


