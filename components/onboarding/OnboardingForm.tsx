"use client";

// Page: Layout-1 (Onboarding — 최초 정보 입력)

import { useState } from "react";
import { motion } from "framer-motion";
import { useApp } from "@/components/providers/AppProvider";
import { BrandHomeLink } from "@/components/layout/BrandHomeLink";
import type { AppMode } from "@/types/user";

const ROLE_OPTIONS: { value: AppMode; label: string; desc: string }[] = [
  { value: "guest", label: "미래주민", desc: "임장에 참여하고 싶어요" },
  { value: "host", label: "동네가이드", desc: "임장 물건을 등록·진행해요" },
  { value: "owner", label: "Owner", desc: "내 집 매도를 맡길래요" },
];

export function OnboardingForm() {
  const { completeOnboarding, authUser } = useApp();
  const [name, setName] = useState(authUser?.name ?? "");
  const [role, setRole] = useState<AppMode>("guest");
  const [phone, setPhone] = useState("");

  const isValid = name.trim().length > 0 && phone.trim().length > 0;

  const handleStart = () => {
    if (!isValid) {
      alert("이름과 전화번호를 입력해 주세요.");
      return;
    }
    completeOnboarding({
      name: name.trim(),
      role,
      phone: phone.trim(),
    });
  };

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col bg-white px-6 pb-10 pt-[max(2rem,env(safe-area-inset-top))]">
      <header className="mb-8 mt-6">
        <BrandHomeLink className="mb-2" textClassName="text-sm font-bold text-primary/70" />
        <h1 className="mt-2 text-2xl font-extrabold leading-snug text-primary">
          처음 오셨네요!
          <br />
          기본 정보를 입력해 주세요
        </h1>
      </header>

      <div className="flex flex-1 flex-col gap-6">
        <label className="block">
          <span className="mb-2 block text-sm font-extrabold text-primary">
            이름
          </span>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="이름을 입력해 주세요"
            className="w-full rounded-xl border border-gray-200 bg-gray-100 px-4 py-3 text-sm outline-none focus:border-primary"
          />
        </label>

        <div>
          <span className="mb-2 block text-sm font-extrabold text-primary">
            기본 역할
          </span>
          <div className="flex flex-col gap-2">
            {ROLE_OPTIONS.map((option) => {
              const selected = role === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setRole(option.value)}
                  aria-pressed={selected}
                  className={[
                    "flex items-center justify-between rounded-xl border-2 px-4 py-3 text-left transition-colors",
                    selected
                      ? "border-primary bg-primary/5"
                      : "border-gray-200 bg-white",
                  ].join(" ")}
                >
                  <span>
                    <span className="block text-sm font-extrabold text-primary">
                      {option.label}
                    </span>
                    <span className="block text-xs text-gray-500">
                      {option.desc}
                    </span>
                  </span>
                  <span
                    className={[
                      "flex h-5 w-5 items-center justify-center rounded-full border-2",
                      selected
                        ? "border-primary bg-primary text-white"
                        : "border-gray-300",
                    ].join(" ")}
                  >
                    {selected ? "✓" : ""}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <label className="block">
          <span className="mb-2 block text-sm font-extrabold text-primary">
            전화번호
          </span>
          <input
            type="tel"
            inputMode="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="010-0000-0000"
            className="w-full rounded-xl border border-gray-200 bg-gray-100 px-4 py-3 text-sm outline-none focus:border-primary"
          />
        </label>
      </div>

      <motion.button
        type="button"
        whileTap={{ scale: 0.98 }}
        onClick={handleStart}
        disabled={!isValid}
        className="mt-8 w-full rounded-xl bg-primary py-4 text-base font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-50"
      >
        시작하기
      </motion.button>
    </div>
  );
}
