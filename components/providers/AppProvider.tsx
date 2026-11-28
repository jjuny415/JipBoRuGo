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
import {
  renewServerSessionCookie,
  renewServerSessionCookieIfDue,
  restoreAuthSessionFromCookie,
} from "@/lib/auth-firebase-session";
import { isLocalDevHost } from "@/lib/auth-env";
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
  signOut: () => Promise<void>;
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
  /** 서버 세션(쿠키)·방금 로그인으로 검증된 신원인지 */
  const [sessionTrusted, setSessionTrusted] = useState(false);
  const [profilePhotoUrl, setProfilePhotoUrlState] = useState<string | null>(
    null,
  );
  const [isHydrated, setIsHydrated] = useState(false);

  const userKey = useMemo(() => getAuthUserKey(authUser), [authUser]);

  useEffect(() => {
    let cancelled = false;

    const boot = async () => {
      const result = await restoreAuthSessionFromCookie();
      if (cancelled) return;

      let restored = result.status === "restored" ? result.authUser : null;

      if (restored) {
        renewServerSessionCookieIfDue();
      } else {
        // 쿠키가 만료됐거나 서버에 닿지 못해도, 기기에 남은 Firebase 로그인이
        // 같은 계정이면 로그인 유지 (직접 로그아웃하기 전까지 자동 재접속)
        await auth.authStateReady();
        if (cancelled) return;
        const storedAuth = loadAuthUser();
        const storedKey = getAuthUserKey(storedAuth);
        if (storedAuth && storedKey && auth.currentUser?.uid === storedKey) {
          const renewed =
            result.status === "signed_out"
              ? await renewServerSessionCookie()
              : "unreachable";
          if (cancelled) return;
          if (renewed !== "rejected") {
            restored = storedAuth;
          }
        }
      }

      if (restored) {
        saveAuthUser(restored);
        setAuthUser(restored);
        setSessionTrusted(true);
        const key = getAuthUserKey(restored);
        if (key) {
          applyUserSession(key, { setUserInfo, setProfilePhotoUrlState });
        }
        setIsHydrated(true);
        return;
      }

      // 배포: localStorage만으로는 로그인으로 보지 않음
      if (!isLocalDevHost()) {
        clearAuthUser();
        await signOutFirebase();
        if (cancelled) return;
        setAuthUser(null);
        setSessionTrusted(false);
        setUserInfo(null);
        setProfilePhotoUrlState(null);
        setIsHydrated(true);
        return;
      }

      // 로컬 개발만: localStorage 폴백 (Admin JSON 없이도 UI 확인 가능)
      const storedAuth = loadAuthUser();
      setAuthUser(storedAuth);
      setSessionTrusted(false);
      const key = getAuthUserKey(storedAuth);
      if (key) {
        applyUserSession(key, { setUserInfo, setProfilePhotoUrlState });
      }
      setIsHydrated(true);
    };

    void boot();
    return () => {
      cancelled = true;
    };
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
    setSessionTrusted(true);
    trackEvent("login", { provider: user.provider });
    const key = getAuthUserKey(user);
    if (key) {
      applyUserSession(key, { setUserInfo, setProfilePhotoUrlState });
    }
  }, []);

  const signOut = useCallback(async () => {
    await signOutFirebase();
    clearAuthUser();
    setAuthUser(null);
    setSessionTrusted(false);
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

  const isAuthenticated =
    authUser !== null && (sessionTrusted || isLocalDevHost());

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
      isAuthenticated,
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
      isAuthenticated,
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
