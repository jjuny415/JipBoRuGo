"use client";

// Page: Layout-3~6 — AppContext (단일 모드) · 로그인 상태 + 프로필(Firestore users 원본)

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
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
  EMPTY_USER_PROFILE,
  isUserOnboarded,
  saveUserProfile,
  subscribeUserProfile,
  type UserProfileDoc,
} from "@/lib/user-db";
import {
  dropLegacyProfileFields,
  readLegacyProfile,
  removeLegacyStorage,
} from "@/lib/local-user-state";
import { DEFAULT_HOST_GUIDE } from "@/lib/host-defaults";
import { toProfilePhotoDataUrl } from "@/lib/image-resize";
import type { AppMode, UserInfo } from "@/types/user";
import type { AuthUser } from "@/types/auth";
import type { HostGuideTemplates } from "@/types/host-property";
import { trackEvent } from "@/lib/analytics";
import "@/lib/install-prompt";

/** 앱은 단일 모드 — 분석 이벤트 태깅 호환용 고정값 */
const APP_MODE: AppMode = "guest";

/** 오프라인이라 서버 확인이 늦을 때 기기 사본만으로 진행하기까지 기다리는 시간 */
const PROFILE_CONFIRM_TIMEOUT_MS = 4000;

interface AppContextValue {
  displayName: string;
  phone: string;
  userInfo: UserInfo | null;
  authUser: AuthUser | null;
  /** `${provider}:${uid}` — 모든 사용자 데이터의 단일 키 */
  userKey: string | null;
  isAuthenticated: boolean;
  isOnboarded: boolean;
  profilePhotoUrl: string | null;
  hostGuideTemplates: HostGuideTemplates;
  appMode: AppMode;
  isHydrated: boolean;
  signIn: (user: AuthUser) => void;
  signOut: () => Promise<void>;
  completeOnboarding: (info: UserInfo) => void;
  setProfilePhotoUrl: (url: string | null) => void;
  saveHostGuideTemplates: (templates: HostGuideTemplates) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function isDefaultTemplates(templates: HostGuideTemplates): boolean {
  return (Object.keys(DEFAULT_HOST_GUIDE) as (keyof HostGuideTemplates)[]).every(
    (key) => templates[key] === DEFAULT_HOST_GUIDE[key],
  );
}

/** 예전에 기기에만 남은 프로필 중 클라우드에 없는 값만 1회 올린다 */
async function uploadLegacyProfile(
  userKey: string,
  current: UserProfileDoc,
): Promise<void> {
  const legacy = readLegacyProfile(userKey);
  if (!legacy) return;

  const patch: Partial<UserProfileDoc> = {};
  if (legacy.userInfo) {
    const cur = current.userInfo;
    const merged: UserInfo = {
      name: cur?.name || legacy.userInfo.name,
      role: cur?.role ?? legacy.userInfo.role,
      phone: cur?.phone || legacy.userInfo.phone,
      legalConsentAt: cur?.legalConsentAt || legacy.userInfo.legalConsentAt,
    };
    if (
      merged.name !== cur?.name ||
      merged.phone !== cur?.phone ||
      merged.legalConsentAt !== cur?.legalConsentAt
    ) {
      patch.userInfo = merged;
    }
  }
  if (legacy.profilePhotoUrl && !current.profilePhotoUrl) {
    try {
      patch.profilePhotoUrl = await toProfilePhotoDataUrl(legacy.profilePhotoUrl);
    } catch {
      // 사진을 못 읽으면 건너뛴다
    }
  }
  if (legacy.hostGuideTemplates && isDefaultTemplates(current.hostGuideTemplates)) {
    patch.hostGuideTemplates = legacy.hostGuideTemplates;
  }

  if (Object.keys(patch).length > 0) {
    await saveUserProfile(userKey, patch);
  }
  dropLegacyProfileFields(userKey);
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  /** 서버 세션(쿠키)·방금 로그인으로 검증된 신원인지 */
  const [sessionTrusted, setSessionTrusted] = useState(false);
  const [authBooted, setAuthBooted] = useState(false);
  /** Firebase 로그인 uid — undefined: 아직 확인 전 */
  const [firebaseUid, setFirebaseUid] = useState<string | null | undefined>(
    undefined,
  );
  const [profile, setProfile] = useState<UserProfileDoc>(EMPTY_USER_PROFILE);
  /** 프로필을 다 불러온 계정 키 ("": 로그인 전) — 계정이 바뀐 직후 빈 프로필로 온보딩이 번쩍이지 않게 */
  const [profileReadyFor, setProfileReadyFor] = useState<string | null>(null);
  const migratedFor = useRef<string | null>(null);

  const userKey = useMemo(() => getAuthUserKey(authUser), [authUser]);

  useEffect(() => {
    removeLegacyStorage();
    return onAuthStateChanged(auth, (user) => setFirebaseUid(user?.uid ?? null));
  }, []);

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
        setAuthBooted(true);
        return;
      }

      // 배포: localStorage만으로는 로그인으로 보지 않음
      if (!isLocalDevHost()) {
        clearAuthUser();
        await signOutFirebase();
        if (cancelled) return;
        setAuthUser(null);
        setSessionTrusted(false);
        setAuthBooted(true);
        return;
      }

      // 로컬 개발만: localStorage 폴백 (Admin JSON 없이도 UI 확인 가능)
      setAuthUser(loadAuthUser());
      setSessionTrusted(false);
      setAuthBooted(true);
    };

    void boot();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!authBooted || firebaseUid === undefined) return;
    setProfile(EMPTY_USER_PROFILE);

    // 로그인 전이거나, Firebase 로그인 없이 화면만 보는 로컬 개발 환경
    if (!userKey || (auth.currentUser?.uid ?? firebaseUid) !== userKey) {
      setProfileReadyFor(userKey ?? "");
      return;
    }

    const markReady = () => setProfileReadyFor(userKey);
    let fallback: ReturnType<typeof setTimeout> | null = null;
    const clearFallback = () => {
      if (fallback) clearTimeout(fallback);
      fallback = null;
    };

    const unsubscribe = subscribeUserProfile(
      userKey,
      (doc, confirmed) => {
        if (!doc && !confirmed) {
          fallback ??= setTimeout(markReady, PROFILE_CONFIRM_TIMEOUT_MS);
          return;
        }
        clearFallback();
        const current = doc ?? EMPTY_USER_PROFILE;
        setProfile(current);
        markReady();

        if (confirmed && migratedFor.current !== userKey) {
          migratedFor.current = userKey;
          void uploadLegacyProfile(userKey, current).catch((error) => {
            migratedFor.current = null;
            console.warn("기기에 남은 프로필 업로드 실패:", error);
          });
        }
      },
      (error) => {
        clearFallback();
        console.warn("프로필 불러오기 실패:", error);
        markReady();
      },
    );

    return () => {
      clearFallback();
      unsubscribe();
    };
  }, [authBooted, userKey, firebaseUid]);

  const signIn = useCallback((user: AuthUser) => {
    saveAuthUser(user);
    setAuthUser(user);
    setSessionTrusted(true);
    trackEvent("login", { provider: user.provider });
  }, []);

  const signOut = useCallback(async () => {
    await signOutFirebase();
    clearAuthUser();
    setAuthUser(null);
    setSessionTrusted(false);
    setProfile(EMPTY_USER_PROFILE);
  }, []);

  const saveProfilePatch = useCallback(
    (patch: Partial<UserProfileDoc>) => {
      setProfile((prev) => ({ ...prev, ...patch }));
      if (!userKey) return;
      void saveUserProfile(userKey, patch).catch((error) => {
        console.warn("프로필 저장 실패:", error);
      });
    },
    [userKey],
  );

  const completeOnboarding = useCallback(
    (info: UserInfo) => {
      saveProfilePatch({ userInfo: info });
      trackEvent("onboarding_complete", {}, APP_MODE);
    },
    [saveProfilePatch],
  );

  const setProfilePhotoUrl = useCallback(
    (url: string | null) => saveProfilePatch({ profilePhotoUrl: url }),
    [saveProfilePatch],
  );

  const saveHostGuideTemplates = useCallback(
    (templates: HostGuideTemplates) =>
      saveProfilePatch({ hostGuideTemplates: templates }),
    [saveProfilePatch],
  );

  const isAuthenticated =
    authUser !== null && (sessionTrusted || isLocalDevHost());
  const { userInfo, profilePhotoUrl, hostGuideTemplates } = profile;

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
      hostGuideTemplates,
      appMode: APP_MODE,
      isHydrated: authBooted && profileReadyFor === (userKey ?? ""),
      signIn,
      signOut,
      completeOnboarding,
      setProfilePhotoUrl,
      saveHostGuideTemplates,
    }),
    [
      userInfo,
      authUser,
      userKey,
      isAuthenticated,
      profilePhotoUrl,
      hostGuideTemplates,
      authBooted,
      profileReadyFor,
      signIn,
      signOut,
      completeOnboarding,
      setProfilePhotoUrl,
      saveHostGuideTemplates,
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
