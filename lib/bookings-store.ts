// Page: Layout-4~7 — Bookings localStorage + Firestore 동기화

import {
  fetchBookingsFromFirestore,
  mergeBookings,
  syncBookingsToFirestore,
} from "@/lib/firebase-bookings";
import { loadBookings, saveBookings } from "@/lib/storage";
import type { AppliedBooking } from "@/types/schedule";

export const BOOKINGS_SYNCED_EVENT = "zipborugo:bookings-synced";

function isBrowser() {
  return typeof window !== "undefined";
}

export function loadBookingsStore(): AppliedBooking[] {
  return loadBookings();
}

export function saveBookingsLocal(bookings: AppliedBooking[]) {
  saveBookings(bookings);
}

function pushBookingsToCloud(bookings: AppliedBooking[]) {
  void syncBookingsToFirestore(bookings).catch((error) => {
    console.warn(
      "Firestore Bookings 동기화 실패 (로컬 데이터는 유지됩니다):",
      error,
    );
  });
}

export function saveBookingsStore(
  bookings: AppliedBooking[],
  options?: { skipCloud?: boolean },
) {
  saveBookingsLocal(bookings);
  if (!options?.skipCloud) {
    pushBookingsToCloud(bookings);
  }
}

export async function refreshBookingsFromCloud(): Promise<AppliedBooking[]> {
  const local = loadBookingsStore();

  try {
    const remote = await fetchBookingsFromFirestore();

    if (remote.length === 0) {
      if (local.length > 0) {
        pushBookingsToCloud(local);
      }
      return local;
    }

    const merged = mergeBookings(local, remote);
    saveBookingsLocal(merged);
    pushBookingsToCloud(merged);

    if (isBrowser()) {
      window.dispatchEvent(new CustomEvent(BOOKINGS_SYNCED_EVENT));
    }

    return merged;
  } catch (error) {
    console.warn(
      "Firestore Bookings 불러오기 실패 (로컬 데이터 사용):",
      error,
    );
    return local;
  }
}
