// Page: Layout-7.1.1 (Host — List Adding) — /host/add/detail 구 경로 리다이렉트

import { redirect } from "next/navigation";
import { ROUTES } from "@/lib/constants";

export default function HostAddDetailRedirectPage() {
  redirect(ROUTES.hostAdd);
}
