// 결제 검증 — 상세 → 결제 화면 → 밀어서 결제 → 티켓 발급 단계별 인원(중복 제거)
// 실행: node --env-file=.env.local scripts/payment-funnel.mjs [--since=2026-12-20] [--exclude=uid,uid]

import { cert, initializeApp } from "firebase-admin/app";
import { getFirestore, Timestamp } from "firebase-admin/firestore";

const args = Object.fromEntries(
  process.argv.slice(2).map((arg) => {
    const [key, value = ""] = arg.replace(/^--/, "").split("=");
    return [key, value];
  }),
);

const json = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
if (!json) {
  console.error("FIREBASE_SERVICE_ACCOUNT_JSON 이 없습니다.");
  process.exit(1);
}

initializeApp({ credential: cert(JSON.parse(json)) });
const db = getFirestore();

const STEPS = [
  ["property_view", "단지 상세 봄"],
  ["payment_view", "결제 화면 들어옴"],
  ["payment_slide", "밀어서 결제함"],
  ["apply_complete", "티켓 발급됨"],
];

const excluded = new Set((args.exclude ?? "").split(",").filter(Boolean));
const since = args.since ? Timestamp.fromDate(new Date(args.since)) : null;

const snapshot = await db
  .collection("events")
  .where("name", "in", STEPS.map(([name]) => name))
  .get();
const usersByStep = new Map(STEPS.map(([name]) => [name, new Set()]));
const countByStep = new Map(STEPS.map(([name]) => [name, 0]));

for (const doc of snapshot.docs) {
  const { name, userId, createdAt } = doc.data();
  if (excluded.has(userId)) continue;
  if (since && (!createdAt || createdAt.toMillis() < since.toMillis())) continue;
  usersByStep.get(name)?.add(userId);
  countByStep.set(name, (countByStep.get(name) ?? 0) + 1);
}

console.log(`기간: ${args.since ? `${args.since} 이후` : "전체"}${excluded.size ? ` · 제외 ${excluded.size}명` : ""}\n`);
const paymentViewers = usersByStep.get("payment_view").size;
for (const [name, label] of STEPS) {
  const people = usersByStep.get(name).size;
  const rate =
    name !== "property_view" && name !== "payment_view" && paymentViewers
      ? ` (결제 화면 대비 ${Math.round((people / paymentViewers) * 100)}%)`
      : "";
  console.log(`${label.padEnd(12)} ${String(people).padStart(4)}명 · ${countByStep.get(name)}회${rate}`);
}
