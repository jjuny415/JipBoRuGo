"use client";



// Page: Layout-7 (Host Mode 1 - Main Page)



import { useApplication } from "@/components/providers/ApplicationProvider";

import { HostPropertyCard } from "@/components/host/HostPropertyCard";

import { AppLink } from "@/components/ui/AppLink";

import { ROUTES } from "@/lib/constants";



export function HostMainList() {

  const { registeredProperties, isHydrated, resetRegistrationDraft } =

    useApplication();



  if (!isHydrated) {

    return <div className="flex-1" aria-hidden />;

  }



  const count = registeredProperties.length;



  const handleAddClick = () => {

    resetRegistrationDraft();

  };



  return (

    <div className="flex flex-1 flex-col">

      <div className="mb-3 flex items-center justify-between">

        <h3 className="text-lg font-extrabold text-primary">LIST ({count})</h3>

        <AppLink

          href={ROUTES.hostAdd}

          onClick={handleAddClick}

          className="flex h-10 w-10 items-center justify-center rounded-lg text-3xl font-light text-primary transition-transform active:scale-95"

          aria-label="매물 추가"

        >

          +

        </AppLink>

      </div>



      {count === 0 ? (

        <div className="flex flex-1 flex-col items-center justify-center gap-3 py-12 text-center">

          <p className="text-sm text-gray-500">

            등록된 임장 매물이 없습니다.

            <br />

            우측 + 버튼으로 매물을 추가해 주세요.

          </p>

          <AppLink

            href={ROUTES.hostAdd}

            onClick={handleAddClick}

            className="rounded-lg bg-primary px-5 py-2.5 text-sm font-bold text-white"

          >

            임장 물건 등록

          </AppLink>

        </div>

      ) : (

        <ul className="flex flex-col gap-3 pb-2">

          {registeredProperties.map((property) => (

            <li key={property.id}>

              <HostPropertyCard property={property} />

            </li>

          ))}

        </ul>

      )}

    </div>

  );

}


