"use client";

// Page: Layout-3 (메인 페이지) — AppContext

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
  loadHostMode,
  loadProfilePhoto,
  loadProperties,
  saveHostMode,
  saveProfilePhoto,
  saveProperties,
} from "@/lib/storage";
import type { Property } from "@/types/property";
import type { UserRole } from "@/types/user";

interface AppContextValue {
  displayName: string;
  profilePhotoUrl: string | null;
  isHostMode: boolean;
  role: UserRole;
  properties: Property[];
  isHydrated: boolean;
  setHostMode: (value: boolean) => void;
  setProfilePhotoUrl: (url: string | null) => void;
  addSampleProperty: () => void;
  removeProperty: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [isHostMode, setIsHostMode] = useState(false);
  const [properties, setProperties] = useState<Property[]>([]);
  const [profilePhotoUrl, setProfilePhotoUrlState] = useState<string | null>(
    null,
  );
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setIsHostMode(loadHostMode());
    setProperties(loadProperties());
    setProfilePhotoUrlState(loadProfilePhoto());
    setIsHydrated(true);
  }, []);

  const setHostMode = useCallback((value: boolean) => {
    setIsHostMode(value);
    saveHostMode(value);
  }, []);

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

  const role: UserRole = isHostMode ? "host" : "participant";

  const value = useMemo(
    () => ({
      displayName: DEFAULT_PARTICIPANT_NAME,
      profilePhotoUrl,
      isHostMode,
      role,
      properties,
      isHydrated,
      setHostMode,
      setProfilePhotoUrl,
      addSampleProperty,
      removeProperty,
    }),
    [
      profilePhotoUrl,
      isHostMode,
      role,
      properties,
      isHydrated,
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
