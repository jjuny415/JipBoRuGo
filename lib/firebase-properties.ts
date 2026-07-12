// Page: Layout-7.1.x — Firestore Properties 저장

import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { RegisteredProperty } from "@/types/host-property";

const PROPERTIES_COLLECTION = "Properties";

/** Layout-7.1.1 플로우에서 생성된 매물을 Firestore Properties에 저장 */
export async function savePropertyToFirestore(
  property: RegisteredProperty,
): Promise<string> {
  const docRef = await addDoc(collection(db, PROPERTIES_COLLECTION), {
    localId: property.id,
    name: property.name,
    address: property.address,
    district: property.district,
    totalHouseholds: property.totalHouseholds,
    constructionYearMonth: property.constructionYearMonth,
    buildingAgeYears: property.buildingAgeYears,
    floorAreaRatio: property.floorAreaRatio,
    buildingCoverageRatio: property.buildingCoverageRatio,
    creatorId: property.creatorId,
    creatorName: property.creatorName,
    tourUnit: property.tourUnit,
    isTourUnitPrivate: property.isTourUnitPrivate,
    tourComponents: property.tourComponents,
    tourMateLabel: property.tourMateLabel,
    oneLineIntro: property.oneLineIntro,
    kaptCode: property.kaptCode,
    subwayStation: property.subwayStation,
    useApprovalDate: property.useApprovalDate,
    imageUrl: property.imageUrl,
    photoUrl: property.photoUrl ?? null,
    guideDetail: property.guideDetail,
    schedules: property.schedules,
    createdAt: property.createdAt,
    savedAt: serverTimestamp(),
  });

  return docRef.id;
}
