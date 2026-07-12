// Page: Layout-7.1.1 (Section 2) — 단지명 검색 API

import { NextResponse } from "next/server";
import { searchApartments } from "@/lib/apartment-api";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("query") ?? "";

  if (query.trim().length < 1) {
    return NextResponse.json({ items: [] });
  }

  try {
    const items = await searchApartments(query);
    return NextResponse.json({ items });
  } catch (error) {
    console.error("아파트 단지 검색 실패:", error);
    return NextResponse.json(
      { items: [], error: "단지 검색에 실패했습니다." },
      { status: 502 },
    );
  }
}
