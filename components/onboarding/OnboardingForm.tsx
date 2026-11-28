"use client";

// Page: Layout-1 (Onboarding — 최초 정보 입력)

import { useState } from "react";
import { motion } from "framer-motion";
import { useApp } from "@/components/providers/AppProvider";
import { BrandHomeLink } from "@/components/layout/BrandHomeLink";
import { AppLink } from "@/components/ui/AppLink";
import { isDisplayNameTaken } from "@/lib/display-name";
import {
  formatMobilePhone,
  isValidMobilePhone,
  maskMobilePhoneInput,
} from "@/lib/phone";
import { ROUTES } from "@/lib/constants";
import {
  popBadge,
  popButton,
  popCard,
  popInput,
  popSectionTitle,
} from "@/lib/pop-ui";

const DUPLICATE_NAME_MESSAGE = "중복된 이름이니 다른 이름을 선택해주세요";

export function OnboardingForm() {
  const { completeOnboarding, authUser, userKey, signOut } = useApp();
  const socialName = authUser?.name?.trim() ?? "";
  const hasSocialName = socialName.length > 0;

  const [name, setName] = useState(socialName);
  const [phone, setPhone] = useState("");
  const [nameEditable, setNameEditable] = useState(!hasSocialName);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [agreePrivacy, setAgreePrivacy] = useState(false);
  const [isChecking, setIsChecking] = useState(false);

  const resolvedName = nameEditable ? name.trim() : socialName;
  const consented = agreeTerms && agreePrivacy;
  const phoneOk = isValidMobilePhone(phone);
  const isValid =
    resolvedName.length > 0 && phoneOk && consented;

  const setAgreeAll = (checked: boolean) => {
    setAgreeTerms(checked);
    setAgreePrivacy(checked);
  };

  const handleStart = async () => {
    if (!consented) {
      alert("이용약관과 개인정보 처리방침에 동의해 주세요.");
      return;
    }
    if (!phoneOk) {
      alert("휴대폰 번호를 확인해 주세요. (예: 010-1234-5678)");
      return;
    }
    if (!resolvedName) {
      alert("이름을 입력해 주세요.");
      return;
    }

    setIsChecking(true);
    try {
      const taken = await isDisplayNameTaken(resolvedName, userKey);
      if (taken) {
        alert(DUPLICATE_NAME_MESSAGE);
        setNameEditable(true);
        if (!nameEditable) {
          setName("");
        }
        return;
      }

      completeOnboarding({
        name: resolvedName,
        role: "guest",
        phone: formatMobilePhone(phone),
        legalConsentAt: new Date().toISOString(),
      });
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col bg-white px-6 pb-10 pt-[max(2rem,env(safe-area-inset-top))]">
      <header className="mb-8 mt-6">
        <BrandHomeLink
          className="mb-2"
          textClassName="text-sm font-bold text-primary/70"
        />
        <span className={popBadge}>👋 환영해요</span>
        <h1 className={`mt-3 ${popSectionTitle} text-2xl leading-snug`}>
          {hasSocialName && !nameEditable ? (
            <>
              {socialName}님, 환영해요!
              <br />
              마지막으로 기본 정보를 입력해 주세요
            </>
          ) : (
            <>
              처음 오셨네요!
              <br />
              기본 정보를 입력해 주세요
            </>
          )}
        </h1>
      </header>

      <div className="flex flex-1 flex-col gap-6">
        {hasSocialName && !nameEditable ? (
          <div className={`${popCard} px-4 py-3`}>
            <p className="text-[11px] font-semibold text-gray-500">이름</p>
            <p className="text-sm font-extrabold text-primary">{socialName}</p>
            <button
              type="button"
              onClick={() => {
                setNameEditable(true);
                setName(socialName);
              }}
              className="mt-1 text-[12px] font-semibold text-muted underline underline-offset-2"
            >
              이름 바꾸기
            </button>
          </div>
        ) : (
          <label className="block">
            <span className={`mb-2 block ${popSectionTitle} text-sm`}>
              이름
            </span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="이름을 입력해 주세요"
              autoComplete="name"
              className={popInput}
            />
          </label>
        )}

        <label className="block">
          <span className={`mb-2 block ${popSectionTitle} text-sm`}>
            전화번호
          </span>
          <input
            type="tel"
            inputMode="numeric"
            value={phone}
            onChange={(e) => setPhone(maskMobilePhoneInput(e.target.value))}
            placeholder="010-1234-5678"
            autoComplete="tel"
            className={popInput}
          />
          {phone.length > 0 && !phoneOk ? (
            <p className="mt-1.5 text-[12px] font-semibold text-primary/80">
              휴대폰 번호 11자리를 입력해 주세요
            </p>
          ) : null}
        </label>

        <div className={`${popCard} space-y-3 p-4`}>
          <p className="text-[12px] font-semibold text-muted">
            시작하기 전에 한 번만 확인해 주세요
          </p>
          <label className="flex items-start gap-3 border-b border-primary/10 pb-3 text-[13px] font-bold leading-snug text-soft-black">
            <input
              type="checkbox"
              checked={consented}
              onChange={(e) => setAgreeAll(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-primary/30 text-primary focus:ring-primary/30"
            />
            <span>약관 전체 동의</span>
          </label>
          <label className="flex items-start gap-3 text-[13px] font-medium leading-snug text-soft-black">
            <input
              type="checkbox"
              checked={agreeTerms}
              onChange={(e) => setAgreeTerms(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-primary/30 text-primary focus:ring-primary/30"
            />
            <span>
              <AppLink
                href={ROUTES.legalTerms}
                className="font-bold text-primary underline underline-offset-2"
              >
                이용약관
              </AppLink>
              에 동의합니다 (필수)
            </span>
          </label>
          <label className="flex items-start gap-3 text-[13px] font-medium leading-snug text-soft-black">
            <input
              type="checkbox"
              checked={agreePrivacy}
              onChange={(e) => setAgreePrivacy(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-primary/30 text-primary focus:ring-primary/30"
            />
            <span>
              <AppLink
                href={ROUTES.legalPrivacy}
                className="font-bold text-primary underline underline-offset-2"
              >
                개인정보 처리방침
              </AppLink>
              에 동의합니다 (필수)
            </span>
          </label>
        </div>
      </div>

      <motion.button
        type="button"
        whileTap={{ scale: 0.98 }}
        onClick={() => void handleStart()}
        disabled={!isValid || isChecking}
        className={`mt-8 w-full py-4 text-base disabled:cursor-not-allowed disabled:opacity-50 ${popButton}`}
      >
        {isChecking ? "확인 중…" : "시작하기 🎟"}
      </motion.button>

      <button
        type="button"
        onClick={() => void signOut()}
        className="mt-4 text-center text-[12px] font-semibold text-muted underline underline-offset-2"
      >
        다른 계정으로 로그인
      </button>
    </div>
  );
}
