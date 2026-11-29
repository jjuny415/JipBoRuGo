// Page: Layout-7.1.x — Firestore Properties 읽기·쓰기 (2단계-A)

import {
  collection,
  doc,
  getDocs,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { normalizeHostWording } from "@/lib/constants";
import {
  DEFAULT_ONE_LINE_INTRO,
  normalizeGuideDetailWording,
  sanitizeMeetingPlace,
  sanitizeOneLineIntro,
} from "@/lib/host-defaults";
import { stripUndefinedForFirestore } from "@/lib/firestore-sanitize";
import type {
  HostGuideDetail,
  HostPropertySchedule,
  RegisteredProperty,
} from "@/types/host-property";

const PROPERTIES_COLLECTION = "Properties";

type FirestorePropertyData = Partial<RegisteredProperty> & {
  localId?: string;
};

function propertyDocRef(propertyId: string) {
  return doc(db, PROPERTIES_COLLECTION, propertyId);
}

function normalizeSchedule(
  schedule: Partial<HostPropertySchedule>,
  index: number,
): HostPropertySchedule {
  return {
    id: schedule.id ?? `schedule-${index}`,
    dateLabel: schedule.dateLabel ?? "",
    timeRange: schedule.timeRange ?? "",
    startHour: schedule.startHour ?? 0,
    startMinute: schedule.startMinute ?? 0,
    endHour: schedule.endHour ?? 0,
    endMinute: schedule.endMinute ?? 0,
    enrolledCount: schedule.enrolledCount ?? 0,
    capacity: schedule.capacity ?? 5,
    status: schedule.status ?? "pending",
    completedAt: schedule.completedAt,
  };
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

function normalizeProperty(
  raw: FirestorePropertyData,
  id: string,
): RegisteredProperty {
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
    schedules: (raw.schedules ?? []).map(normalizeSchedule),
    createdAt: raw.createdAt ?? new Date().toISOString(),
    ...(raw.deletedAt ? { deletedAt: raw.deletedAt } : {}),
  };
}

function fromFirestoreDoc(
  docId: string,
  data: FirestorePropertyData,
): RegisteredProperty {
  const id =
    typeof data.localId === "string" && data.localId.length > 0
      ? data.localId
      : docId;
  return normalizeProperty(data, id);
}

function toFirestorePayload(property: RegisteredProperty) {
  const { id, ...rest } = property;
  return stripUndefinedForFirestore({
    ...rest,
    localId: id,
    updatedAt: serverTimestamp(),
  });
}

function mergePropertyPair(
  a: RegisteredProperty,
  b: RegisteredProperty,
): RegisteredProperty {
  const aTime = Date.parse(a.createdAt) || 0;
  const bTime = Date.parse(b.createdAt) || 0;
  const base = bTime >= aTime ? b : a;
  const other = bTime >= aTime ? a : b;
  const scheduleMap = new Map<string, HostPropertySchedule>();

  for (const schedule of [...other.schedules, ...base.schedules]) {
    scheduleMap.set(schedule.id, schedule);
  }

  const deletedAt = a.deletedAt || b.deletedAt;
  return {
    ...base,
    schedules: Array.from(scheduleMap.values()),
    ...(deletedAt ? { deletedAt } : {}),
  };
}

/** local + remote 병합 — id 기준, 일정은 합집합 */
export function mergeRegisteredProperties(
  local: RegisteredProperty[],
  remote: RegisteredProperty[],
): RegisteredProperty[] {
  const byId = new Map<string, RegisteredProperty>();

  for (const property of local) {
    byId.set(property.id, property);
  }

  for (const remoteProperty of remote) {
    const existing = byId.get(remoteProperty.id);
    if (!existing) {
      byId.set(remoteProperty.id, remoteProperty);
      continue;
    }
    byId.set(remoteProperty.id, mergePropertyPair(existing, remoteProperty));
  }

  return Array.from(byId.values());
}

export async function fetchPropertiesFromFirestore(): Promise<RegisteredProperty[]> {
  const snap = await getDocs(collection(db, PROPERTIES_COLLECTION));
  const byId = new Map<string, RegisteredProperty>();

  for (const docSnap of snap.docs) {
    const property = fromFirestoreDoc(docSnap.id, docSnap.data());
    if (!property.name.trim()) continue;
    const existing = byId.get(property.id);

    if (!existing) {
      byId.set(property.id, property);
      continue;
    }

    if (docSnap.id === property.id) {
      byId.set(property.id, property);
    } else {
      byId.set(property.id, mergePropertyPair(existing, property));
    }
  }

  return Array.from(byId.values());
}

export async function syncPropertyToFirestore(
  property: RegisteredProperty,
): Promise<void> {
  await setDoc(propertyDocRef(property.id), toFirestorePayload(property), {
    merge: true,
  });
}

/** Firestore 규칙상 creatorId == auth.uid 인 문서만 쓸 수 있으므로 내 투어만 올린다 */
export async function syncPropertiesToFirestore(
  properties: RegisteredProperty[],
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) return;
  const mine = properties.filter((property) => property.creatorId === uid);
  const results = await Promise.allSettled(
    mine.map((property) => syncPropertyToFirestore(property)),
  );
  const failed = results.filter((r) => r.status === "rejected");
  if (failed.length > 0) {
    throw (failed[0] as PromiseRejectedResult).reason;
  }
}

/** Layout-7.1.1 등록 완료 시 Firestore 저장 */
export async function savePropertyToFirestore(
  property: RegisteredProperty,
): Promise<string> {
  await syncPropertyToFirestore(property);
  return property.id;
}
