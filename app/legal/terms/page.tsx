// Page: Layout-1 보조 — 이용약관 (가입 동의용 요약)

import { AppLink } from "@/components/ui/AppLink";
import { ROUTES } from "@/lib/constants";

export default function LegalTermsPage() {
  return (
    <main className="mx-auto min-h-dvh w-full max-w-lg bg-white px-6 py-10">
      <AppLink href={ROUTES.home} className="text-[13px] font-semibold text-muted">
        ← 돌아가기
      </AppLink>
      <h1 className="mt-6 font-display text-2xl text-soft-black">이용약관</h1>
      <p className="mt-2 text-[13px] font-medium text-muted">
        집보러GO를 편하게 쓰기 위한 약속이에요.
      </p>
      <div className="mt-8 space-y-5 text-[14px] font-medium leading-relaxed text-soft-black/90">
        <section>
          <h2 className="mb-1 text-[15px] font-bold">1. 서비스</h2>
          <p>
            집보러GO는 동네 선배가 연 투어를 구경하고, 함께 놀러 가는 경험을
            연결합니다. 부동산 중개·매매 계약 서비스가 아닙니다.
          </p>
        </section>
        <section>
          <h2 className="mb-1 text-[15px] font-bold">2. 계정</h2>
          <p>
            소셜 로그인으로 계정을 만들며, 기본 정보(이름·연락처)는 투어 안내에
            필요합니다. 타인의 정보를 도용하면 이용이 제한될 수 있습니다.
          </p>
        </section>
        <section>
          <h2 className="mb-1 text-[15px] font-bold">3. 투어 매너</h2>
          <p>
            투어는 이웃의 삶을 구경하는 자리입니다. 무단 촬영, 과도한 소음,
            차별·혐오 발언은 금지하며, 현장 안내에 따라 주세요.
          </p>
        </section>
        <section>
          <h2 className="mb-1 text-[15px] font-bold">4. 책임</h2>
          <p>
            투어 중 개인 소지품·이동·현장 안전은 각자 주의해 주세요. 서비스는
            연결을 도우며, 개별 만남에서 발생하는 분쟁의 당사자가 아닙니다.
          </p>
        </section>
      </div>
    </main>
  );
}
