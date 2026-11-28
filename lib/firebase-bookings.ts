// Page: Admin — Firestore Bookings 동기화

import {
  collection,
  doc,
  getDocs,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { normalizeAppliedBooking } from "@/lib/application-booking";
import type { AppliedBooking } from "@/types/schedule";

const BOOKINGS_COLLECTION = "Bookings";

function bookingDocRef(bookingId: string) {
  return doc(db, BOOKINGS_COLLECTION, bookingId);
}

function normalizeBooking(raw: Partial<AppliedBooking>, id: string): AppliedBooking {
  return normalizeAppliedBooking({ ...raw, id });
}

export function mergeBookings(
  local: AppliedBooking[],
  remote: AppliedBooking[],
): AppliedBooking[] {
  const byId = new Map<string, AppliedBooking>();

  for (const booking of local) {
    byId.set(booking.id, booking);
  }

  for (const booking of remote) {
    const existing = byId.get(booking.id);
    if (!existing) {
      byId.set(booking.id, booking);
      continue;
    }

    const existingTime = Date.parse(existing.appliedAt) || 0;
    const remoteTime = Date.parse(booking.appliedAt) || 0;
    byId.set(booking.id, remoteTime >= existingTime ? booking : existing);
  }

  return Array.from(byId.values());
}

export async function fetchBookingsFromFirestore(): Promise<AppliedBooking[]> {
  const snap = await getDocs(collection(db, BOOKINGS_COLLECTION));
  return snap.docs.map((docSnap) =>
    normalizeBooking(docSnap.data() as Partial<AppliedBooking>, docSnap.id),
  );
}

export async function syncBookingToFirestore(
  booking: AppliedBooking,
): Promise<void> {
  await setDoc(
    bookingDocRef(booking.id),
    {
      ...booking,
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );
}

/** 신규 생성은 본인 신청만 가능 — 내 신청만 올린다 (호스트 상태 변경은 개별 sync) */
export async function syncBookingsToFirestore(
  bookings: AppliedBooking[],
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) return;
  const mine = bookings.filter((booking) => booking.applicantId === uid);
  const results = await Promise.allSettled(
    mine.map((booking) => syncBookingToFirestore(booking)),
  );
  const failed = results.filter((r) => r.status === "rejected");
  if (failed.length > 0) {
    throw (failed[0] as PromiseRejectedResult).reason;
  }
}
