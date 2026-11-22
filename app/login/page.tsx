// Page: Layout-2 (Login) — /login → 게이트(/) 리다이렉트

import { redirect } from "next/navigation";

export default function LoginPageRoute() {
  redirect("/");
}
