// Page: Layout-7.1.1 (Section 2) — 단지 상세정보 API

import { NextResponse } from "next/server";
import { getApartmentDetail } from "@/lib/apartment-api";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const kaptCode = searchParams.get("kaptCode") ?? "";

  if (!kaptCode.trim()) {
    return NextResponse.json(
      { error: "kaptCode가 필요합니다." },
      { status: 400 },
    );
  }

  try {
    const detail = await getApartmentDetail(kaptCode);
    return NextResponse.json(detail);
  } catch (error) {
    console.error("아파트 상세정보 조회 실패:", error);
    return NextResponse.json(
      { error: "단지 정보 조회에 실패했습니다." },
      { status: 502 },
    );
  }
}
