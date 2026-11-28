// Page: Layout-1 보조 — 개인정보 처리방침 (가입 동의용 요약)

import { AppLink } from "@/components/ui/AppLink";
import { ROUTES } from "@/lib/constants";

export default function LegalPrivacyPage() {
  return (
    <main className="mx-auto min-h-dvh w-full max-w-lg bg-white px-6 py-10">
      <AppLink href={ROUTES.home} className="text-[13px] font-semibold text-muted">
        ← 돌아가기
      </AppLink>
      <h1 className="mt-6 font-display text-2xl text-soft-black">
        개인정보 처리방침
      </h1>
      <p className="mt-2 text-[13px] font-medium text-muted">
        어떤 정보를 왜 쓰는지 짧게 알려드려요.
      </p>
      <div className="mt-8 space-y-5 text-[14px] font-medium leading-relaxed text-soft-black/90">
        <section>
          <h2 className="mb-1 text-[15px] font-bold">1. 수집 항목</h2>
          <p>
            소셜 로그인 식별 정보, 이름, 연락처, 투어 개설·신청 기록, 서비스
            이용 로그를 수집할 수 있습니다.
          </p>
        </section>
        <section>
          <h2 className="mb-1 text-[15px] font-bold">2. 이용 목적</h2>
          <p>
            로그인·본인 확인, 투어 안내·일정 조율, 서비스 개선, 고객 문의 응대에
            사용합니다. 매수 심사·신용 평가 목적으로는 쓰지 않습니다.
          </p>
        </section>
        <section>
          <h2 className="mb-1 text-[15px] font-bold">3. 보관</h2>
          <p>
            회원 탈퇴 또는 목적 달성 시까지 보관하며, 관련 법령에 따라 필요한
            기간 동안 보관할 수 있습니다.
          </p>
        </section>
        <section>
          <h2 className="mb-1 text-[15px] font-bold">4. 제3자 제공</h2>
          <p>
            법령에 따른 경우를 제외하고, 동의 없이 외부에 판매·제공하지 않습니다.
            로그인·저장을 위해 Firebase 등 인프라를 이용할 수 있습니다.
          </p>
        </section>
        <section>
          <h2 className="mb-1 text-[15px] font-bold">5. 문의</h2>
          <p>
            개인정보 관련 문의는 서비스 내 프로필·운영 채널로 연락해 주세요.
          </p>
        </section>
      </div>
    </main>
  );
}
