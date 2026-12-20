// 행동 기록 — Firestore `events`에 남긴다. 조회는 운영자만(firestore.rules).
// 기록 실패는 화면 흐름에 영향 주지 않게 조용히 넘긴다.

import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

export function trackEvent(
  name: string,
  props?: Record<string, unknown>,
  mode?: string,
): void {
  if (typeof window === "undefined") return;
  const userId = auth.currentUser?.uid;
  if (!userId) return;

  void addDoc(collection(db, "events"), {
    name,
    userId,
    props: JSON.parse(JSON.stringify(props ?? {})),
    mode: mode ?? "guest",
    path: window.location.pathname,
    createdAt: serverTimestamp(),
  }).catch((error) => {
    console.warn("기록 실패:", error);
  });
}
