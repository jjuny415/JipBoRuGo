// Page: Public — 단지 커버·갤러리 맵 (캐러셀·카드·상세 표시용)

import { NextResponse } from "next/server";
import { listApartmentPhotos } from "@/lib/firebase-admin-apartment-photos";
import { coverMapFromRecords, galleryMapFromRecords } from "@/lib/tour-image";
import { isFirebaseAdminConfigured } from "@/lib/firebase-admin";

export const runtime = "nodejs";

export async function GET() {
  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json({ photos: [], covers: {}, galleries: {} });
  }

  try {
    const photos = await listApartmentPhotos();
    return NextResponse.json({
      photos,
      covers: coverMapFromRecords(photos),
      galleries: galleryMapFromRecords(photos),
    });
  } catch (error) {
    console.error("apartment-photos GET failed:", error);
    return NextResponse.json({ photos: [], covers: {}, galleries: {} });
  }
}
