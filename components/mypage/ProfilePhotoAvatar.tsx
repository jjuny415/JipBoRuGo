"use client";

// Page: Layout-6 / Layout-8 — 프로필 사진 (호스트·게스트 공통)

import { useRef } from "react";
import { useApp } from "@/components/providers/AppProvider";

const MAX_FILE_SIZE = 2 * 1024 * 1024;
const ACCEPT = "image/jpeg,image/png,image/webp,image/gif";

interface ProfilePhotoAvatarProps {
  displayName: string;
}

export function ProfilePhotoAvatar({ displayName }: ProfilePhotoAvatarProps) {
  const { profilePhotoUrl, setProfilePhotoUrl } = useApp();
  const inputRef = useRef<HTMLInputElement>(null);

  const openPicker = () => {
    inputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("이미지 파일만 선택할 수 있습니다.");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      alert("이미지 크기는 2MB 이하여야 합니다.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setProfilePhotoUrl(reader.result);
      }
    };
    reader.onerror = () => {
      alert("이미지를 불러오지 못했습니다. 다시 시도해 주세요.");
    };
    reader.readAsDataURL(file);
  };

  return (
    <>
      <button
        type="button"
        onClick={openPicker}
        className="relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-gray-200 text-sm font-bold text-gray-500 shadow-md transition-transform active:scale-95"
        aria-label="프로필 사진 변경"
      >
        {profilePhotoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- localStorage data URL
          <img
            src={profilePhotoUrl}
            alt={`${displayName} 프로필 사진`}
            className="h-full w-full object-cover"
          />
        ) : (
          <span className="flex flex-col items-center leading-tight">
            Photo
            <span className="mt-0.5 text-[9px] font-semibold text-primary/70">
              탭하여 추가
            </span>
          </span>
        )}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT}
        className="sr-only"
        aria-hidden
        onChange={handleFileChange}
      />
    </>
  );
}
