// Page: Admin — Firestore Bookings 동기화

import {
  collection,
  doc,
  getDocs,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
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

export async function syncBookingsToFirestore(
  bookings: AppliedBooking[],
): Promise<void> {
  await Promise.all(bookings.map((booking) => syncBookingToFirestore(booking)));
}
