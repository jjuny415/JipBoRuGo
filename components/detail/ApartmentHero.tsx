// Page: Layout-4 (Guest-Imjang List) — 단지 히어로

import Image from "next/image";
import type { RegisteredProperty } from "@/types/host-property";

interface ApartmentHeroProps {
  property: RegisteredProperty;
}

export function ApartmentHero({ property }: ApartmentHeroProps) {
  return (
    <section className="mb-4">
      <div className="relative mb-3 h-44 w-full overflow-hidden rounded-xl bg-sky-50">
        <Image
          src={property.imageUrl}
          alt={`${property.name} 단지 전경`}
          fill
          className="object-cover"
          sizes="(max-width: 512px) 100vw, 512px"
          priority
        />
      </div>
      <h2 className="text-xl font-extrabold text-gray-900">{property.name}</h2>
    </section>
  );
}
