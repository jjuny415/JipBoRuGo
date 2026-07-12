"use client";

// Page: Layout-3~9 — AppContext (미래주민·호스트·오너 3모드)

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { DEFAULT_PARTICIPANT_NAME, DEFAULT_PHONE } from "@/lib/constants";
import {
  clearAuthUser,
  clearUserInfo,
  loadAppMode,
  loadAuthUser,
  loadProfilePhoto,
  loadUserInfo,
  saveAppMode,
  saveAuthUser,
  saveProfilePhoto,
  saveUserInfo,
} from "@/lib/storage";
import { signOutFirebase } from "@/lib/auth-google";
import type { AppMode, UserInfo, UserRole } from "@/types/user";
import type { AuthUser } from "@/types/auth";

interface AppContextValue {
  displayName: string;
  phone: string;
  userInfo: UserInfo | null;
  authUser: AuthUser | null;
  isAuthenticated: boolean;
  isOnboarded: boolean;
  profilePhotoUrl: string | null;
  appMode: AppMode;
  isHostMode: boolean;
  isOwnerMode: boolean;
  isGuestMode: boolean;
  role: UserRole;
  isHydrated: boolean;
  signIn: (user: AuthUser) => void;
  signOut: () => void;
  completeOnboarding: (info: UserInfo) => void;
  updateUserPhone: (phone: string) => void;
  resetUserInfo: () => void;
  setAppMode: (mode: AppMode) => void;
  setHostMode: (value: boolean) => void;
  setProfilePhotoUrl: (url: string | null) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [appMode, setAppModeState] = useState<AppMode>("guest");
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [profilePhotoUrl, setProfilePhotoUrlState] = useState<string | null>(
    null,
  );
  const [isHydrated, setIsHydrated] = useState(false);

  // 앱 첫 렌더링 시 localStorage에서 인증/온보딩 정보를 불러와 자동 로그인 처리
  useEffect(() => {
    setAuthUser(loadAuthUser());
    const storedUserInfo = loadUserInfo();
    if (storedUserInfo) {
      setUserInfo(storedUserInfo);
      // 저장된 기본 역할에 맞는 모드로 자동 진입
      setAppModeState(storedUserInfo.role);
    } else {
      setAppModeState(loadAppMode());
    }
    setProfilePhotoUrlState(loadProfilePhoto());
    setIsHydrated(true);
  }, []);

  const setAppMode = useCallback((mode: AppMode) => {
    setAppModeState(mode);
    saveAppMode(mode);
  }, []);

  const setHostMode = useCallback(
    (value: boolean) => {
      setAppMode(value ? "host" : "guest");
    },
    [setAppMode],
  );

  const signIn = useCallback((user: AuthUser) => {
    saveAuthUser(user);
    setAuthUser(user);
  }, []);

  const signOut = useCallback(() => {
    void signOutFirebase();
    clearAuthUser();
    setAuthUser(null);
  }, []);

  const completeOnboarding = useCallback(
    (info: UserInfo) => {
      saveUserInfo(info);
      setUserInfo(info);
      setAppMode(info.role);
    },
    [setAppMode],
  );

  const updateUserPhone = useCallback((phone: string) => {
    setUserInfo((prev) => {
      if (!prev) return prev;
      const next = { ...prev, phone: phone.trim() };
      saveUserInfo(next);
      return next;
    });
  }, []);

  const resetUserInfo = useCallback(() => {
    clearUserInfo();
    setUserInfo(null);
  }, []);

  const setProfilePhotoUrl = useCallback((url: string | null) => {
    setProfilePhotoUrlState(url);
    saveProfilePhoto(url);
  }, []);

  const isHostMode = appMode === "host";
  const isOwnerMode = appMode === "owner";
  const isGuestMode = appMode === "guest";

  const role: UserRole =
    appMode === "host" ? "host" : appMode === "owner" ? "owner" : "participant";

  const value = useMemo(
    () => ({
      displayName:
        userInfo?.name?.trim() ||
        authUser?.name?.trim() ||
        DEFAULT_PARTICIPANT_NAME,
      phone: userInfo?.phone?.trim() || DEFAULT_PHONE,
      userInfo,
      authUser,
      isAuthenticated: authUser !== null,
      isOnboarded: userInfo !== null,
      profilePhotoUrl,
      appMode,
      isHostMode,
      isOwnerMode,
      isGuestMode,
      role,
      isHydrated,
      signIn,
      signOut,
      completeOnboarding,
      updateUserPhone,
      resetUserInfo,
      setAppMode,
      setHostMode,
      setProfilePhotoUrl,
    }),
    [
      userInfo,
      authUser,
      profilePhotoUrl,
      appMode,
      isHostMode,
      isOwnerMode,
      isGuestMode,
      role,
      isHydrated,
      signIn,
      signOut,
      completeOnboarding,
      updateUserPhone,
      resetUserInfo,
      setAppMode,
      setHostMode,
      setProfilePhotoUrl,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used within AppProvider");
  }
  return ctx;
}
