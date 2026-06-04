"use client";



// Page: Layout-6 (My Page)



import { useApplication } from "@/components/providers/ApplicationProvider";

import { AppLink } from "@/components/ui/AppLink";

import { ROUTES } from "@/lib/constants";

import { toPath } from "@/lib/paths";



export function AppliedScheduleSection() {

  const {

    appliedBookings,

    isBookingTourCompleted,

    hasReviewForBooking,

    isHydrated,

  } = useApplication();



  if (!isHydrated) {

    return <div className="h-24" aria-hidden />;

  }



  const count = appliedBookings.length;



  return (

    <section>

      <h3 className="mb-3 text-base font-extrabold text-primary">

        내가 신청한 임장 일정 {count}건

      </h3>



      {count === 0 ? (

        <p className="rounded-xl border border-dashed border-sky-200 py-8 text-center text-sm text-gray-500">

          아직 신청한 일정이 없습니다.

          <br />

          매물 상세에서 임장 일정을 신청해 보세요.

        </p>

      ) : (

        <div className="overflow-hidden rounded-xl border border-primary/40">

          <div className="grid grid-cols-[1.1fr_1fr_auto] gap-1 border-b border-primary/30 bg-sky-50/80 px-2 py-2 text-[10px] font-bold text-primary">

            <span>시간</span>

            <span>임장메이트</span>

            <span className="text-center">상세보기/신청</span>

          </div>

          <ul className="divide-y divide-primary/20">

            {appliedBookings.map((booking) => {

              const completed = isBookingTourCompleted(booking.id);

              const reviewed = hasReviewForBooking(booking.id);



              return (

                <li

                  key={booking.id}

                  className="grid grid-cols-[1.1fr_1fr_auto] items-stretch gap-1 p-2 text-[10px]"

                >

                  <div className="rounded border border-gray-200 px-2 py-2 leading-snug text-gray-800">

                    <p className="font-semibold">{booking.dateLabel}</p>

                    <p>{booking.timeRange}</p>

                  </div>

                  <div className="flex items-center rounded border-2 border-primary/70 px-2 py-2 text-center font-semibold leading-snug text-gray-800">

                    {booking.tourMateLabel}

                  </div>

                  <div className="flex items-center justify-center">

                    {completed && !reviewed ? (

                      <AppLink

                        href={toPath(ROUTES.reviewWrite, {

                          bookingId: booking.id,

                        })}

                        className="flex min-h-[52px] min-w-[72px] items-center justify-center rounded-lg bg-primary px-2 py-2 text-center text-[10px] font-bold text-white"

                      >

                        리뷰 작성

                      </AppLink>

                    ) : completed && reviewed ? (

                      <AppLink

                        href={toPath(ROUTES.reviewList, {

                          hostKey: booking.propertyId,

                        })}

                        className="flex min-h-[52px] min-w-[72px] items-center justify-center rounded-lg bg-sky-500 px-2 py-2 text-center text-[10px] font-bold text-white"

                      >

                        리뷰 보기

                      </AppLink>

                    ) : (

                      <span className="flex min-h-[52px] min-w-[72px] items-center justify-center rounded-lg bg-primary px-2 py-2 text-center text-[10px] font-bold text-white">

                        신청완료

                      </span>

                    )}

                  </div>

                </li>

              );

            })}

          </ul>

        </div>

      )}

    </section>

  );

}


