"use client";



// Page: Layout-4 (APT Detail)



import { motion } from "framer-motion";

import { useApplication } from "@/components/providers/ApplicationProvider";

import { AppLink } from "@/components/ui/AppLink";

import { ROUTES } from "@/lib/constants";

import type { TourSchedule } from "@/types/schedule";



interface ScheduleRowProps {

  schedule: TourSchedule;

  propertyId: string;

}



export function ScheduleRow({ schedule, propertyId }: ScheduleRowProps) {

  const { selectSchedule, appliedBookings } = useApplication();



  const isFull = schedule.enrolledCount >= schedule.capacity;

  const alreadyApplied = appliedBookings.some(

    (b) => b.scheduleId === schedule.id,

  );



  const handleApplyClick = () => {

    if (isFull || alreadyApplied) return;

    selectSchedule(schedule.id, propertyId);

  };



  return (

    <div className="grid grid-cols-[1.1fr_1fr_auto] items-stretch gap-1 p-2 text-[10px]">

      <div className="rounded border border-gray-200 px-2 py-2 leading-snug text-gray-800">

        <p className="font-semibold">{schedule.dateLabel}</p>

        <p>{schedule.timeRange}</p>

      </div>

      <div className="flex items-center rounded border-2 border-primary/70 px-2 py-2 text-center font-semibold leading-snug text-gray-800">

        {schedule.tourMateLabel}

      </div>

      <div className="flex items-center justify-center">

        {isFull ? (

          <span className="flex min-h-[52px] min-w-[72px] items-center justify-center rounded-lg bg-gray-400 px-2 py-2 text-center text-[10px] font-bold leading-tight text-white">

            {schedule.capacity}/{schedule.capacity}명

            <br />

            마감

          </span>

        ) : alreadyApplied ? (

          <span className="flex min-h-[52px] min-w-[72px] flex-col items-center justify-center rounded-lg bg-primary px-2 py-2 text-center text-[10px] font-bold leading-tight text-white">

            신청완료

            <br />

            {schedule.enrolledCount}/{schedule.capacity}명

          </span>

        ) : (

          <AppLink

            href={ROUTES.applyPayment}

            onClick={handleApplyClick}

            className="flex min-h-[52px] min-w-[72px] flex-col items-center justify-center rounded-lg bg-primary px-2 py-2 text-center text-[10px] font-bold leading-tight text-white shadow-sm active:scale-[0.98]"

          >

            {schedule.enrolledCount}/{schedule.capacity}명

            <br />

            집보러 GO

          </AppLink>

        )}

      </div>

    </div>

  );

}


