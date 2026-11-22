// Page: Layout-2 (Login) — 카카오 인가코드 → 토큰 교환 → 사용자 정보

import { NextResponse } from "next/server";
import type { AuthUser } from "@/types/auth";
import { buildAuthLoginResponse } from "@/lib/auth-oauth-response";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let code = "";
  let redirectUri = "";
  try {
    const body = (await request.json()) as {
      code?: string;
      redirectUri?: string;
    };
    code = body.code ?? "";
    redirectUri = body.redirectUri ?? "";
  } catch {
    return NextResponse.json({ error: "잘못된 요청입니다." }, { status: 400 });
  }

  if (!code || !redirectUri) {
    return NextResponse.json(
      { error: "code와 redirectUri가 필요합니다." },
      { status: 400 },
    );
  }

  const clientId = process.env.NEXT_PUBLIC_KAKAO_REST_KEY;
  if (!clientId) {
    return NextResponse.json(
      { error: "카카오 REST 키가 설정되지 않았습니다." },
      { status: 500 },
    );
  }

  try {
    // 1) 인가코드 → 액세스 토큰
    // REST API 키의 Client Secret이 [사용함]이면 client_secret이 필수다.
    // 설정돼 있으면 함께 전송(KOE010: Bad client credentials 방지).
    const tokenParams = new URLSearchParams({
      grant_type: "authorization_code",
      client_id: clientId,
      redirect_uri: redirectUri,
      code,
    });
    const clientSecret = process.env.KAKAO_CLIENT_SECRET;
    if (clientSecret) {
      tokenParams.set("client_secret", clientSecret);
    }

    const tokenRes = await fetch("https://kauth.kakao.com/oauth/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded;charset=utf-8",
      },
      body: tokenParams,
      cache: "no-store",
    });

    const tokenJson = (await tokenRes.json()) as {
      access_token?: string;
      error?: string;
      error_description?: string;
    };

    if (!tokenRes.ok || !tokenJson.access_token) {
      console.error("카카오 토큰 교환 실패:", tokenJson);
      return NextResponse.json(
        { error: "카카오 토큰 교환에 실패했습니다." },
        { status: 502 },
      );
    }

    // 2) 액세스 토큰 → 사용자 정보
    const meRes = await fetch("https://kapi.kakao.com/v2/user/me", {
      headers: {
        Authorization: `Bearer ${tokenJson.access_token}`,
        "Content-Type": "application/x-www-form-urlencoded;charset=utf-8",
      },
      cache: "no-store",
    });

    const me = (await meRes.json()) as {
      id?: number;
      kakao_account?: {
        email?: string;
        profile?: { nickname?: string; profile_image_url?: string };
      };
    };

    if (!meRes.ok || !me.id) {
      console.error("카카오 사용자 정보 조회 실패:", me);
      return NextResponse.json(
        { error: "카카오 사용자 정보 조회에 실패했습니다." },
        { status: 502 },
      );
    }

    const profile = me.kakao_account?.profile;
    const authUser: AuthUser = {
      uid: `kakao_${me.id}`,
      provider: "kakao",
      name: profile?.nickname ?? "",
      email: me.kakao_account?.email ?? "",
      photoURL: profile?.profile_image_url ?? "",
    };

    return NextResponse.json(await buildAuthLoginResponse(authUser));
  } catch (error) {
    console.error("카카오 로그인 처리 실패:", error);
    return NextResponse.json(
      { error: "카카오 로그인 처리 중 오류가 발생했습니다." },
      { status: 500 },
    );
  }
}
