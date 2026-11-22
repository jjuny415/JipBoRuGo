// Page: Layout-1 (Onboarding) — 표시 이름 확인 (핵심 4기능: 최소 가입)

import { NextResponse } from "next/server";
import { normalizeDisplayName } from "@/lib/display-name";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let name = "";

  try {
    const body = (await request.json()) as { name?: string };
    name = body.name ?? "";
  } catch {
    return NextResponse.json({ error: "잘못된 요청입니다." }, { status: 400 });
  }

  const normalized = normalizeDisplayName(name);
  if (!normalized) {
    return NextResponse.json({ error: "이름이 필요합니다." }, { status: 400 });
  }

  // 관리자 Firestore 조회는 제거됨 — 이름은 로컬에서만 검사
  return NextResponse.json({ taken: false });
}
