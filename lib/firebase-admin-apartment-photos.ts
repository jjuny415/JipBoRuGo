// Server-only — 단지 포토 공개 조회 (구경 피드용). 관리자 UI는 없음.

import { getFirestore } from "firebase-admin/firestore";
import { ensureFirebaseAdminApp } from "@/lib/firebase-admin";
import type { ApartmentPhotoRecord } from "@/types/apartment-photo";

const COLLECTION = "apartmentPhotos";

function normalizeRecord(
  id: string,
  raw: FirebaseFirestore.DocumentData,
): ApartmentPhotoRecord {
  return {
    kaptCode: String(raw.kaptCode ?? id),
    name: String(raw.name ?? ""),
    district: String(raw.district ?? ""),
    coverUrl: String(raw.coverUrl ?? ""),
    galleryUrls: Array.isArray(raw.galleryUrls)
      ? raw.galleryUrls.map(String).filter(Boolean)
      : [],
    note: raw.note ? String(raw.note) : undefined,
    updatedAt: String(raw.updatedAt ?? ""),
    updatedBy: raw.updatedBy ? String(raw.updatedBy) : undefined,
  };
}

export async function listApartmentPhotos(): Promise<ApartmentPhotoRecord[]> {
  ensureFirebaseAdminApp();
  const snap = await getFirestore().collection(COLLECTION).get();
  return snap.docs.map((doc) => normalizeRecord(doc.id, doc.data()));
}
