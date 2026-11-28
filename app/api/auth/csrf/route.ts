// Page: Layout-2 — 세션 발급용 CSRF 토큰

import { NextResponse } from "next/server";
import {
  applyCsrfCookie,
  createCsrfToken,
} from "@/lib/auth-session-server";

export const runtime = "nodejs";

export async function GET() {
  const csrfToken = createCsrfToken();
  const response = NextResponse.json({ csrfToken });
  applyCsrfCookie(response, csrfToken);
  return response;
}
