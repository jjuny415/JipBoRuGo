// Page: Layout-7 (Host Mode 1 - Main Page)



import Image from "next/image";

import { ROUTES } from "@/lib/constants";

import { toPath } from "@/lib/paths";

import { AppLink } from "@/components/ui/AppLink";

import {

  formatConstructionInfo,

  formatRatio,

} from "@/lib/apartment-sample";

import type { RegisteredProperty } from "@/types/host-property";



interface HostPropertyCardProps {

  property: RegisteredProperty;

}



export function HostPropertyCard({ property }: HostPropertyCardProps) {

  const constructionText = formatConstructionInfo(property);

  const ratioText = formatRatio(property);



  const tourUnitDisplay = property.isTourUnitPrivate

    ? "비공개"

    : property.tourUnit;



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

          <p className="text-xs text-gray-600">{property.address}</p>

          <p className="text-xs text-gray-700">{constructionText}</p>

          <p className="text-xs text-gray-600">{ratioText}</p>

          <p className="text-xs font-semibold text-primary">

            임장메이트 : {property.tourMateLabel}

          </p>

          {!property.isTourUnitPrivate && property.tourUnit ? (

            <p className="text-xs text-gray-500">임장물건 : {tourUnitDisplay}</p>

          ) : null}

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


