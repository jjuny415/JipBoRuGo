"use client";

// Page: Layout-3~6 — AppContext (단일 모드)

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { DEFAULT_PARTICIPANT_NAME, DEFAULT_PHONE } from "@/lib/constants";
import { loadAuthUser, saveAuthUser, clearAuthUser } from "@/lib/storage";
import { signOutFirebase } from "@/lib/auth-google";
import { auth } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { getAuthUserKey } from "@/lib/tour-card";
import {
  isUserOnboarded,
  loadUserStore,
  patchUserStore,
  refreshUserStoreFromCloud,
  syncProfilePhoto,
  syncUserInfo,
  syncUserPhone,
} from "@/lib/user-store";
import type { AppMode, UserInfo } from "@/types/user";
import type { AuthUser } from "@/types/auth";
import type { UserKey } from "@/types/user-store";
import { trackEvent } from "@/lib/analytics";

/** 앱은 단일 모드 — 분석 이벤트 태깅 호환용 고정값 */
const APP_MODE: AppMode = "guest";

interface AppContextValue {
  displayName: string;
  phone: string;
  userInfo: UserInfo | null;
  authUser: AuthUser | null;
  /** `${provider}:${uid}` — 모든 사용자 데이터의 단일 키 */
  userKey: UserKey | null;
  isAuthenticated: boolean;
  isOnboarded: boolean;
  profilePhotoUrl: string | null;
  appMode: AppMode;
  isHydrated: boolean;
  signIn: (user: AuthUser) => void;
  signOut: () => void;
  completeOnboarding: (info: UserInfo) => void;
  updateUserPhone: (phone: string) => void;
  resetUserInfo: () => void;
  setProfilePhotoUrl: (url: string | null) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function applyUserSession(
  userKey: UserKey,
  setters: {
    setUserInfo: (v: UserInfo | null) => void;
    setProfilePhotoUrlState: (v: string | null) => void;
  },
) {
  const store = loadUserStore(userKey);
  setters.setUserInfo(store.userInfo);
  setters.setProfilePhotoUrlState(store.profilePhotoUrl);
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [profilePhotoUrl, setProfilePhotoUrlState] = useState<string | null>(
    null,
  );
  const [isHydrated, setIsHydrated] = useState(false);

  const userKey = useMemo(() => getAuthUserKey(authUser), [authUser]);

  useEffect(() => {
    const storedAuth = loadAuthUser();
    setAuthUser(storedAuth);
    const key = getAuthUserKey(storedAuth);
    if (key) {
      applyUserSession(key, { setUserInfo, setProfilePhotoUrlState });
    }
    setIsHydrated(true);
  }, []);

  useEffect(() => {
    if (!isHydrated || !userKey) return;

    applyUserSession(userKey, { setUserInfo, setProfilePhotoUrlState });

    const syncFromCloud = () => {
      void refreshUserStoreFromCloud(userKey).then((merged) => {
        setUserInfo(merged.userInfo);
        setProfilePhotoUrlState(merged.profilePhotoUrl);
      });
    };

    if (auth.currentUser) {
      syncFromCloud();
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        syncFromCloud();
      }
    });

    return unsubscribe;
  }, [userKey, isHydrated]);

  const signIn = useCallback((user: AuthUser) => {
    saveAuthUser(user);
    setAuthUser(user);
    trackEvent("login", { provider: user.provider });
    const key = getAuthUserKey(user);
    if (key) {
      applyUserSession(key, { setUserInfo, setProfilePhotoUrlState });
    }
  }, []);

  const signOut = useCallback(() => {
    void signOutFirebase();
    clearAuthUser();
    setAuthUser(null);
    setUserInfo(null);
    setProfilePhotoUrlState(null);
  }, []);

  const completeOnboarding = useCallback(
    (info: UserInfo) => {
      if (!userKey) return;
      const store = syncUserInfo(userKey, info);
      setUserInfo(store.userInfo);
      trackEvent("onboarding_complete", { name: info.name }, APP_MODE);
    },
    [userKey],
  );

  const updateUserPhone = useCallback(
    (phone: string) => {
      if (!userKey) return;
      const store = syncUserPhone(userKey, phone);
      setUserInfo(store.userInfo);
    },
    [userKey],
  );

  const resetUserInfo = useCallback(() => {
    if (!userKey) return;
    patchUserStore(userKey, { userInfo: null });
    setUserInfo(null);
  }, [userKey]);

  const setProfilePhotoUrl = useCallback(
    (url: string | null) => {
      setProfilePhotoUrlState(url);
      if (userKey) {
        syncProfilePhoto(userKey, url);
      }
    },
    [userKey],
  );

  const value = useMemo(
    () => ({
      displayName:
        userInfo?.name?.trim() ||
        authUser?.name?.trim() ||
        DEFAULT_PARTICIPANT_NAME,
      phone: userInfo?.phone?.trim() || DEFAULT_PHONE,
      userInfo,
      authUser,
      userKey,
      isAuthenticated: authUser !== null,
      isOnboarded: isUserOnboarded(userInfo),
      profilePhotoUrl,
      appMode: APP_MODE,
      isHydrated,
      signIn,
      signOut,
      completeOnboarding,
      updateUserPhone,
      resetUserInfo,
      setProfilePhotoUrl,
    }),
    [
      userInfo,
      authUser,
      userKey,
      profilePhotoUrl,
      isHydrated,
      signIn,
      signOut,
      completeOnboarding,
      updateUserPhone,
      resetUserInfo,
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
