// Page: Layout-3~7 — Firestore가 원본: 투어(Properties)·일정(Schedules)·신청(Bookings)

import {
  collection,
  doc,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
  type DocumentData,
  type Unsubscribe,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { normalizeHostWording } from "@/lib/constants";
import {
  DEFAULT_ONE_LINE_INTRO,
  normalizeGuideDetailWording,
  sanitizeMeetingPlace,
  sanitizeOneLineIntro,
} from "@/lib/host-defaults";
import { stripUndefinedForFirestore } from "@/lib/firestore-sanitize";
import { normalizeAppliedBooking } from "@/lib/application-booking";
import type {
  HostGuideDetail,
  HostPropertySchedule,
  RegisteredProperty,
} from "@/types/host-property";
import type { AppliedBooking } from "@/types/schedule";

const PROPERTIES = "Properties";
const SCHEDULES = "Schedules";
const BOOKINGS = "Bookings";

export type TourFields = Omit<RegisteredProperty, "id" | "schedules" | "deletedAt">;

interface ScheduleDoc extends HostPropertySchedule {
  propertyId: string;
}

function normalizeGuideDetail(
  detail: Partial<HostGuideDetail> | undefined,
): HostGuideDetail {
  return normalizeGuideDetailWording({
    transportationParking: detail?.transportationParking ?? "",
    meetingPlace: sanitizeMeetingPlace(detail?.meetingPlace ?? ""),
    tourCourseGuide: detail?.tourCourseGuide ?? "",
    precautions: detail?.precautions ?? "",
    hostContact: detail?.hostContact ?? "",
  });
}

function normalizeTour(id: string, raw: DocumentData): RegisteredProperty {
  return {
    id,
    creatorId: raw.creatorId ?? "",
    creatorName: raw.creatorName ?? "",
    name: raw.name ?? "",
    address: raw.address ?? "",
    district: raw.district ?? "",
    totalHouseholds: raw.totalHouseholds ?? 0,
    constructionYearMonth: raw.constructionYearMonth ?? "",
    buildingAgeYears: raw.buildingAgeYears ?? 0,
    floorAreaRatio: raw.floorAreaRatio ?? 0,
    buildingCoverageRatio: raw.buildingCoverageRatio ?? 0,
    tourUnit: raw.tourUnit ?? "",
    isTourUnitPrivate: raw.isTourUnitPrivate ?? false,
    tourComponents: raw.tourComponents ?? [],
    tourMateLabel: normalizeHostWording(raw.tourMateLabel ?? ""),
    oneLineIntro: sanitizeOneLineIntro(raw.oneLineIntro ?? DEFAULT_ONE_LINE_INTRO),
    tourDescription: raw.tourDescription ?? "",
    kaptCode: raw.kaptCode ?? "",
    subwayStation: raw.subwayStation ?? "",
    useApprovalDate: raw.useApprovalDate ?? "",
    imageUrl: raw.imageUrl ?? "",
    photoUrl: raw.photoUrl,
    guideDetail: normalizeGuideDetail(raw.guideDetail),
    schedules: [],
    createdAt: raw.createdAt ?? new Date(0).toISOString(),
  };
}

function normalizeScheduleDoc(id: string, raw: DocumentData): ScheduleDoc {
  return {
    id,
    propertyId: raw.propertyId ?? "",
    dateLabel: raw.dateLabel ?? "",
    timeRange: raw.timeRange ?? "",
    startHour: raw.startHour ?? 0,
    startMinute: raw.startMinute ?? 0,
    endHour: raw.endHour ?? 0,
    endMinute: raw.endMinute ?? 0,
    enrolledCount: raw.enrolledCount ?? 0,
    capacity: raw.capacity ?? 5,
    status: raw.status ?? "pending",
    completedAt: raw.completedAt,
  };
}

function toScheduleDoc(
  schedule: HostPropertySchedule,
  propertyId: string,
  creatorId: string,
) {
  return stripUndefinedForFirestore({
    propertyId,
    creatorId,
    dateLabel: schedule.dateLabel,
    timeRange: schedule.timeRange,
    startHour: schedule.startHour,
    startMinute: schedule.startMinute,
    endHour: schedule.endHour,
    endMinute: schedule.endMinute,
    enrolledCount: 0,
    capacity: schedule.capacity,
    status: schedule.status,
    completedAt: schedule.completedAt,
    createdAt: serverTimestamp(),
  });
}

function toTourDoc(property: RegisteredProperty) {
  const { id: _id, schedules: _schedules, deletedAt: _deleted, ...fields } = property;
  return stripUndefinedForFirestore({ ...fields, updatedAt: serverTimestamp() });
}

function assembleTours(
  tours: Map<string, RegisteredProperty>,
  schedules: Map<string, ScheduleDoc>,
): RegisteredProperty[] {
  const byProperty = new Map<string, HostPropertySchedule[]>();
  for (const { propertyId, ...schedule } of schedules.values()) {
    const list = byProperty.get(propertyId);
    if (list) list.push(schedule);
    else byProperty.set(propertyId, [schedule]);
  }

  return [...tours.values()]
    .map((tour) => ({
      ...tour,
      schedules: (byProperty.get(tour.id) ?? []).sort((a, b) =>
        a.id.localeCompare(b.id, undefined, { numeric: true }),
      ),
    }))
    .sort((a, b) => (Date.parse(a.createdAt) || 0) - (Date.parse(b.createdAt) || 0));
}

/** 모든 투어 + 일정 실시간 구독 — 두 컬렉션이 한 번씩 도착한 뒤부터 알린다 */
export function subscribeTours(
  onChange: (tours: RegisteredProperty[]) => void,
  onError: (error: unknown) => void,
): Unsubscribe {
  let tours: Map<string, RegisteredProperty> | null = null;
  let schedules: Map<string, ScheduleDoc> | null = null;
  const emit = () => {
    if (tours && schedules) onChange(assembleTours(tours, schedules));
  };

  const unsubTours = onSnapshot(
    collection(db, PROPERTIES),
    (snap) => {
      tours = new Map();
      for (const d of snap.docs) {
        const tour = normalizeTour(d.id, d.data());
        if (tour.name.trim()) tours.set(d.id, tour);
      }
      emit();
    },
    onError,
  );
  const unsubSchedules = onSnapshot(
    collection(db, SCHEDULES),
    (snap) => {
      schedules = new Map();
      for (const d of snap.docs) {
        schedules.set(d.id, normalizeScheduleDoc(d.id, d.data()));
      }
      emit();
    },
    onError,
  );

  return () => {
    unsubTours();
    unsubSchedules();
  };
}

/** 내가 한 신청 + 내 투어에 들어온 신청 실시간 구독 */
export function subscribeMyBookings(
  userKey: string,
  onChange: (bookings: AppliedBooking[]) => void,
  onError: (error: unknown) => void,
): Unsubscribe {
  let asApplicant: AppliedBooking[] | null = null;
  let asHost: AppliedBooking[] | null = null;
  const emit = () => {
    if (!asApplicant || !asHost) return;
    const byId = new Map<string, AppliedBooking>();
    for (const b of [...asApplicant, ...asHost]) byId.set(b.id, b);
    onChange(
      [...byId.values()].sort(
        (a, b) => (Date.parse(a.appliedAt) || 0) - (Date.parse(b.appliedAt) || 0),
      ),
    );
  };
  const toBookings = (docs: { id: string; data: () => DocumentData }[]) =>
    docs.map((d) => normalizeAppliedBooking({ ...d.data(), id: d.id }));

  const unsubApplicant = onSnapshot(
    query(collection(db, BOOKINGS), where("applicantId", "==", userKey)),
    (snap) => {
      asApplicant = toBookings(snap.docs);
      emit();
    },
    onError,
  );
  const unsubHost = onSnapshot(
    query(collection(db, BOOKINGS), where("hostId", "==", userKey)),
    (snap) => {
      asHost = toBookings(snap.docs);
      emit();
    },
    onError,
  );

  return () => {
    unsubApplicant();
    unsubHost();
  };
}

export async function createTour(property: RegisteredProperty): Promise<void> {
  const batch = writeBatch(db);
  batch.set(doc(db, PROPERTIES, property.id), toTourDoc(property));
  for (const schedule of property.schedules) {
    batch.set(
      doc(db, SCHEDULES, schedule.id),
      toScheduleDoc(schedule, property.id, property.creatorId),
    );
  }
  await batch.commit();
}

export async function updateTour(
  propertyId: string,
  patch: Partial<TourFields>,
): Promise<void> {
  await updateDoc(
    doc(db, PROPERTIES, propertyId),
    stripUndefinedForFirestore({ ...patch, updatedAt: serverTimestamp() }),
  );
}

export async function addSchedules(
  propertyId: string,
  creatorId: string,
  schedules: HostPropertySchedule[],
): Promise<void> {
  const batch = writeBatch(db);
  for (const schedule of schedules) {
    batch.set(
      doc(db, SCHEDULES, schedule.id),
      toScheduleDoc(schedule, propertyId, creatorId),
    );
  }
  await batch.commit();
}

export async function updateScheduleStatus(
  scheduleId: string,
  patch: Pick<HostPropertySchedule, "status"> & { completedAt?: string },
): Promise<void> {
  await updateDoc(doc(db, SCHEDULES, scheduleId), stripUndefinedForFirestore(patch));
}

/** 일정 삭제 — 마지막 일정이면 투어도 함께 삭제 */
export async function deleteSchedule(
  scheduleId: string,
  alsoDeletePropertyId?: string,
): Promise<void> {
  const batch = writeBatch(db);
  batch.delete(doc(db, SCHEDULES, scheduleId));
  if (alsoDeletePropertyId) {
    batch.delete(doc(db, PROPERTIES, alsoDeletePropertyId));
  }
  await batch.commit();
}

export type ApplyResult = "ok" | "already" | "full" | "closed" | "missing";

/** 신청 — 정원 확인·인원 증가·신청 저장을 한 번에 (서버 연결 필요) */
export async function applyToSchedule(booking: AppliedBooking): Promise<ApplyResult> {
  const scheduleRef = doc(db, SCHEDULES, booking.scheduleId);
  const bookingRef = doc(db, BOOKINGS, booking.id);

  return runTransaction(db, async (tx) => {
    const scheduleSnap = await tx.get(scheduleRef);
    if (!scheduleSnap.exists()) return "missing";
    const bookingSnap = await tx.get(bookingRef);
    if (bookingSnap.exists()) return "already";

    const schedule = normalizeScheduleDoc(scheduleSnap.id, scheduleSnap.data());
    if (schedule.status !== "pending") return "closed";
    if (schedule.enrolledCount >= schedule.capacity) return "full";

    const { id: _id, ...fields } = booking;
    tx.set(
      bookingRef,
      stripUndefinedForFirestore({ ...fields, createdAt: serverTimestamp() }),
    );
    tx.update(scheduleRef, { enrolledCount: schedule.enrolledCount + 1 });
    return "ok";
  });
}
