// Page: Layout-2 (Login) — OAuth 후 Firebase Custom Token 발급

import { NextResponse } from "next/server";
import type { AuthUser } from "@/types/auth";
import {
  isFirebaseAdminConfigured,
  verifyGoogleIdToken,
} from "@/lib/firebase-admin";
import { buildAuthLoginResponse } from "@/lib/auth-oauth-response";

export const runtime = "nodejs";

/** 구글 Firebase ID 토큰 → 통합 userKey Custom Token */
export async function POST(request: Request) {
  let idToken = "";
  try {
    const body = (await request.json()) as { idToken?: string };
    idToken = body.idToken ?? "";
  } catch {
    return NextResponse.json({ error: "잘못된 요청입니다." }, { status: 400 });
  }

  if (!idToken) {
    return NextResponse.json(
      { error: "idToken이 필요합니다." },
      { status: 400 },
    );
  }

  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json(
      { error: "Firebase Admin 미설정" },
      { status: 503 },
    );
  }

  try {
    const decoded = await verifyGoogleIdToken(idToken);
    const authUser: AuthUser = {
      uid: decoded.uid,
      provider: "google",
      name: decoded.name ?? "",
      email: decoded.email ?? "",
      photoURL: decoded.picture ?? "",
    };

    return NextResponse.json(await buildAuthLoginResponse(authUser));
  } catch (error) {
    console.error("구글 Firebase 토큰 검증 실패:", error);
    return NextResponse.json(
      { error: "구글 로그인 검증에 실패했습니다." },
      { status: 401 },
    );
  }
}
