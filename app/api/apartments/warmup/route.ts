// Page: Layout-7.1.1 (Section 2) — 단지 목록 사전 적재(prefetch) API

import { NextResponse } from "next/server";
import { warmUpApartments } from "@/lib/apartment-api";

export const runtime = "nodejs";

export async function GET() {
  try {
    await warmUpApartments();
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("단지 목록 사전 적재 실패:", error);
    return NextResponse.json({ ok: false }, { status: 502 });
  }
}
