// Page: Layout-2 (Login) — 네이버 인가코드 → 토큰 교환 → 사용자 정보

import { NextResponse } from "next/server";
import type { AuthUser } from "@/types/auth";
import { buildAuthLoginResponse } from "@/lib/auth-oauth-response";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let code = "";
  let state = "";
  try {
    const body = (await request.json()) as { code?: string; state?: string };
    code = body.code ?? "";
    state = body.state ?? "";
  } catch {
    return NextResponse.json({ error: "잘못된 요청입니다." }, { status: 400 });
  }

  if (!code || !state) {
    return NextResponse.json(
      { error: "code와 state가 필요합니다." },
      { status: 400 },
    );
  }

  // 브라우저 authorize는 NEXT_PUBLIC_*, 토큰 교환은 서버 키 — 둘 중 하나만 넣어도 동작하게 맞춤
  const clientId =
    process.env.NAVER_CLIENT_ID?.trim()
    || process.env.NEXT_PUBLIC_NAVER_CLIENT_ID?.trim();
  const clientSecret = process.env.NAVER_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) {
    return NextResponse.json(
      { error: "네이버 키가 설정되지 않았습니다." },
      { status: 500 },
    );
  }

  try {
    // 1) 인가코드 → 액세스 토큰
    const tokenParams = new URLSearchParams({
      grant_type: "authorization_code",
      client_id: clientId,
      client_secret: clientSecret,
      code,
      state,
    });
    const tokenRes = await fetch(
      `https://nid.naver.com/oauth2.0/token?${tokenParams.toString()}`,
      { cache: "no-store" },
    );

    const tokenJson = (await tokenRes.json()) as {
      access_token?: string;
      error?: string;
      error_description?: string;
    };

    if (!tokenRes.ok || !tokenJson.access_token) {
      console.error("네이버 토큰 교환 실패:", tokenJson);
      return NextResponse.json(
        { error: "네이버 토큰 교환에 실패했습니다." },
        { status: 502 },
      );
    }

    // 2) 액세스 토큰 → 사용자 정보
    const meRes = await fetch("https://openapi.naver.com/v1/nid/me", {
      headers: { Authorization: `Bearer ${tokenJson.access_token}` },
      cache: "no-store",
    });

    const me = (await meRes.json()) as {
      resultcode?: string;
      response?: {
        id?: string;
        nickname?: string;
        name?: string;
        email?: string;
        profile_image?: string;
      };
    };

    if (!meRes.ok || !me.response?.id) {
      console.error("네이버 사용자 정보 조회 실패:", me);
      return NextResponse.json(
        { error: "네이버 사용자 정보 조회에 실패했습니다." },
        { status: 502 },
      );
    }

    const profile = me.response;
    const authUser: AuthUser = {
      uid: `naver_${profile.id}`,
      provider: "naver",
      name: profile.name || profile.nickname || "",
      email: profile.email ?? "",
      photoURL: profile.profile_image ?? "",
    };

    return NextResponse.json(await buildAuthLoginResponse(authUser));
  } catch (error) {
    console.error("네이버 로그인 처리 실패:", error);
    return NextResponse.json(
      { error: "네이버 로그인 처리 중 오류가 발생했습니다." },
      { status: 500 },
    );
  }
}
