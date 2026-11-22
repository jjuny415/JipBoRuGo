// 단지 사진 등록 — Firestore apartmentPhotos/{kaptCode} upsert
// 실행: node --env-file=.env.local scripts/set-apartment-cover.mjs <kaptCode> <coverUrl> [name] [district] [galleryUrl,galleryUrl...]
// galleryUrls는 인자를 준 경우에만 덮어쓴다. 이름이 같은데 kaptCode가 비어 있는 투어(Properties)도 함께 연결한다.

import { cert, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

const [kaptCode, coverUrl, name = "", district = "", galleryCsv] =
  process.argv.slice(2);
if (!kaptCode || !coverUrl) {
  console.error("사용법: <kaptCode> <coverUrl> [name] [district] [galleryCsv]");
  process.exit(1);
}

const json = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
if (!json) {
  console.error("FIREBASE_SERVICE_ACCOUNT_JSON 이 없습니다.");
  process.exit(1);
}

initializeApp({ credential: cert(JSON.parse(json)) });
const db = getFirestore();

const record = {
  kaptCode,
  coverUrl,
  updatedAt: new Date().toISOString(),
  updatedBy: "scripts/set-apartment-cover",
};
if (name) record.name = name;
if (district) record.district = district;
if (galleryCsv !== undefined) {
  record.galleryUrls = galleryCsv
    .split(",")
    .map((u) => u.trim())
    .filter(Boolean);
}

await db.collection("apartmentPhotos").doc(kaptCode).set(record, { merge: true });
console.log(`apartmentPhotos/${kaptCode} → cover ${coverUrl}`);
if (record.galleryUrls) {
  console.log(`  gallery: ${record.galleryUrls.join(", ") || "(비움)"}`);
}

if (name) {
  const baseName = name.replace(/아파트$/, "");
  const props = await db.collection("Properties").get();
  for (const doc of props.docs) {
    const d = doc.data();
    const propName = String(d.name ?? "").replace(/아파트$/, "");
    if (!d.kaptCode && propName === baseName) {
      await doc.ref.set({ kaptCode }, { merge: true });
      console.log(`Properties/${doc.id} (${d.name}) kaptCode ← ${kaptCode}`);
    }
  }
}
