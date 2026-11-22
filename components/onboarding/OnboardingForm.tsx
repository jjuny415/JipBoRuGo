"use client";

// Page: Layout-1 (Onboarding — 최초 정보 입력)

import { useState } from "react";
import { motion } from "framer-motion";
import { useApp } from "@/components/providers/AppProvider";
import { BrandHomeLink } from "@/components/layout/BrandHomeLink";
import { isDisplayNameTaken } from "@/lib/display-name";
import {
  popBadge,
  popButton,
  popCard,
  popInput,
  popSectionTitle,
} from "@/lib/pop-ui";

const DUPLICATE_NAME_MESSAGE = "중복된 이름이니 다른 이름을 선택해주세요";

export function OnboardingForm() {
  const { completeOnboarding, authUser, userKey } = useApp();
  const socialName = authUser?.name?.trim() ?? "";
  const hasSocialName = socialName.length > 0;

  const [name, setName] = useState(socialName);
  const [phone, setPhone] = useState("");
  const [nameEditable, setNameEditable] = useState(!hasSocialName);
  const [isChecking, setIsChecking] = useState(false);

  const resolvedName = nameEditable ? name.trim() : socialName;
  const isValid = resolvedName.length > 0 && phone.trim().length > 0;

  const handleStart = async () => {
    if (!isValid) {
      alert(
        nameEditable || !hasSocialName
          ? "이름과 전화번호를 입력해 주세요."
          : "전화번호를 입력해 주세요.",
      );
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
        phone: phone.trim(),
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
            inputMode="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="010-0000-0000"
            className={popInput}
          />
        </label>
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
    </div>
  );
}
