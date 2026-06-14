"use client";

// Page: Layout-3~9 — AppContext (게스트·호스트·오너 3모드)

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { DEFAULT_PARTICIPANT_NAME } from "@/lib/constants";
import { SAMPLE_MAPO_PROPERTY } from "@/lib/sample-data";
import {
  loadAppMode,
  loadProfilePhoto,
  loadProperties,
  saveAppMode,
  saveProfilePhoto,
  saveProperties,
} from "@/lib/storage";
import type { Property } from "@/types/property";
import type { AppMode, UserRole } from "@/types/user";

interface AppContextValue {
  displayName: string;
  profilePhotoUrl: string | null;
  appMode: AppMode;
  isHostMode: boolean;
  isOwnerMode: boolean;
  isGuestMode: boolean;
  role: UserRole;
  properties: Property[];
  isHydrated: boolean;
  setAppMode: (mode: AppMode) => void;
  setHostMode: (value: boolean) => void;
  setProfilePhotoUrl: (url: string | null) => void;
  addSampleProperty: () => void;
  removeProperty: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [appMode, setAppModeState] = useState<AppMode>("guest");
  const [properties, setProperties] = useState<Property[]>([]);
  const [profilePhotoUrl, setProfilePhotoUrlState] = useState<string | null>(
    null,
  );
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setAppModeState(loadAppMode());
    setProperties(loadProperties());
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

  const addSampleProperty = useCallback(() => {
    setProperties((prev) => {
      const exists = prev.some((p) => p.id === SAMPLE_MAPO_PROPERTY.id);
      const next = exists ? prev : [...prev, SAMPLE_MAPO_PROPERTY];
      saveProperties(next);
      return next;
    });
  }, []);

  const removeProperty = useCallback((id: string) => {
    setProperties((prev) => {
      const next = prev.filter((p) => p.id !== id);
      saveProperties(next);
      return next;
    });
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
      displayName: DEFAULT_PARTICIPANT_NAME,
      profilePhotoUrl,
      appMode,
      isHostMode,
      isOwnerMode,
      isGuestMode,
      role,
      properties,
      isHydrated,
      setAppMode,
      setHostMode,
      setProfilePhotoUrl,
      addSampleProperty,
      removeProperty,
    }),
    [
      profilePhotoUrl,
      appMode,
      isHostMode,
      isOwnerMode,
      isGuestMode,
      role,
      properties,
      isHydrated,
      setAppMode,
      setHostMode,
      setProfilePhotoUrl,
      addSampleProperty,
      removeProperty,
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
